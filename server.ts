import express from 'express';
import path from 'path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import * as geminiService from './src/server/geminiService.ts';
import { db, initDatabase, hashPassword, verifyPassword, generateId } from './src/server/db.ts';
import {
  attachAuth,
  requireAuth,
  requireAdmin,
  createSessionToken,
  loadUserById,
  type AuthedRequest,
} from './src/server/auth.ts';
import { generateAiAnalyticsSummary } from './src/server/analyticsAi.ts';
import { DEFAULT_LANGUAGE, normalizeLanguage } from './src/i18n/languages.ts';
import {
  matchRecommendedProducts,
  CATEGORY_LABELS_7,
  getLocalizedProductName,
} from './src/data/agriProducts.ts';
import {
  getRegionalDemandPrediction,
  getAgreementsBundle,
  createCompanyAgreement,
  signCompanyAgreement,
  updateAgreementStatus,
  getProductExpiryStockIntelligence,
  updateProductStockControl,
  notifyCompanyStockAlert,
  getRevenueForecastIntelligence,
  askAdminBusinessAssistant,
  dispatchN8nNotification,
  getDisabledOrUnavailableProductIds,
} from './src/server/adminEnterpriseService.ts';
import {
  getFarmerReviewableOrders,
  submitFarmerReview,
  updateFarmerReview,
  reportReviewForInvestigation,
  getAdminCompanyReviewsAnalytics,
  moderateAdminReview,
} from './src/server/reviewsService.ts';
import {
  getFarmerPesticideReviewableOrders,
  submitPesticideProblemReview,
  getAdminPesticideReviewsAnalytics,
} from './src/server/pesticideReviewsService.ts';

dotenv.config();
initDatabase();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getFarmerBundle(userId: string) {
  const profile = loadUserById(userId);
  if (!profile) return null;
  const details = db.prepare(`SELECT * FROM farmer_details WHERE user_id = ?`).get(userId) as any;
  return {
    ...profile,
    farmer_details: details || null,
  };
}

function logAdminAction(adminId: string, actionType: string, targetType: string, targetId: string, details: string) {
  db.prepare(`
    INSERT INTO admin_activity_logs (id, admin_id, action_type, target_type, target_id, details)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(generateId('log'), adminId, actionType, targetType, targetId, details);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setSessionCookie(req: express.Request, res: express.Response, token: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie('agrimitra_token', token, {
    httpOnly: true,
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps,
    maxAge: 7 * 86400000,
  });
}

function clearSessionCookie(req: express.Request, res: express.Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie('agrimitra_token', {
    httpOnly: true,
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps,
  });
}

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  app.use(express.json({ limit: '30mb' }));
  app.use(express.urlencoded({ extended: true, limit: '30mb' }));
  app.use(attachAuth);

  // ==========================================================
  // 1. AUTHENTICATION & PROFILE ROUTES (Farmer & Admin RBAC)
  // ==========================================================

  // Public Farmer Registration (Strictly assigns 'farmer' role server-side)
  app.post('/api/auth/register', (req, res) => {
    try {
      const {
        fullName,
        email,
        mobileNumber,
        password,
        state = 'Karnataka',
        district = 'Mandya',
        village = '',
        preferredLanguage = DEFAULT_LANGUAGE,
        profilePhotoUrl = null,
        farmName = '',
        totalLandArea = 2.0,
        landMeasurementUnit = 'Acres',
        soilType = 'Red Sandy Loam',
        mainCrops = '',
        irrigationAvailability = 'Borewell',
        taluk = '',
      } = req.body;

      if (!fullName || !email || !mobileNumber || !password) {
        res.status(400).json({ error: 'MISSING_FIELDS', message: 'Full name, email, mobile number, and password are required.' });
        return;
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        res.status(400).json({ error: 'INVALID_EMAIL', message: 'Please enter a valid email address.' });
        return;
      }

      if (String(password).length < 6) {
        res.status(400).json({ error: 'WEAK_PASSWORD', message: 'Password must be at least 6 characters.' });
        return;
      }

      const existing = db.prepare('SELECT id FROM profiles WHERE email = ?').get(normalizedEmail);
      if (existing) {
        res.status(409).json({ error: 'EMAIL_EXISTS', message: 'An account with this email already exists.' });
        return;
      }

      const userId = generateId('usr');
      const pwHash = hashPassword(String(password));
      const langClean = normalizeLanguage(preferredLanguage, DEFAULT_LANGUAGE);

      db.exec('BEGIN IMMEDIATE');
      try {
        db.prepare(`
          INSERT INTO profiles (id, email, full_name, mobile_number, password_hash, state, district, village, preferred_language, profile_photo_url, account_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        `).run(userId, normalizedEmail, String(fullName).trim(), String(mobileNumber).trim(), pwHash, String(state), String(district), String(village), langClean, profilePhotoUrl);

        // SECURITY: Never allow public registration of admin role
        db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'farmer')`).run(generateId('role'), userId);

        db.prepare(`
          INSERT INTO farmer_details (id, user_id, farm_name, total_land_area, land_measurement_unit, soil_type, main_crops, irrigation_availability, taluk)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          generateId('fd'),
          userId,
          String(farmName || ''),
          Number(totalLandArea) || 1.0,
          String(landMeasurementUnit || 'Acres'),
          String(soilType || 'Red Sandy Loam'),
          String(mainCrops || ''),
          String(irrigationAvailability || 'Borewell'),
          String(taluk || '')
        );

        // Welcome notification
        db.prepare(`
          INSERT INTO notifications (id, recipient_user_id, category, title_en, title_kn, message_en, message_kn, action_feature)
          VALUES (?, ?, 'general', ?, ?, ?, ?, 'farmer-dashboard')
        `).run(
          generateId('notif'),
          userId,
          'Welcome to AgriMitra AI!',
          'ಅಗ್ರಿಮಿತ್ರ AI ಗೆ ಸ್ವಾಗತ!',
          `Your farmer account for ${district} is active. You can scan crops, check APMC rates, or report agricultural problems anytime.`,
          `${district} ಜಿಲ್ಲೆಯ ನಿಮ್ಮ ರೈತ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿದೆ. ಬೆಳೆ ರೋಗ ಪತ್ತೆ, APMC ದರ ಮತ್ತು ಕೃಷಿ ಸಮಸ್ಯೆ ವರದಿ ಸೌಲಭ್ಯಗಳನ್ನು ಬಳಸಿ.`
        );
        db.exec('COMMIT');
      } catch (txErr: any) {
        try { db.exec('ROLLBACK'); } catch { /* ignore */ }
        throw txErr;
      }

      const token = createSessionToken(userId, 'farmer');
      setSessionCookie(req, res, token);
      res.status(201).json({ token, user: getFarmerBundle(userId) });
    } catch (err: any) {
      if (String(err?.message || '').includes('UNIQUE constraint failed: profiles.email')) {
        res.status(409).json({ error: 'EMAIL_EXISTS', message: 'An account with this email already exists.' });
        return;
      }
      console.error('Register error:', err);
      res.status(500).json({ error: 'REGISTER_FAILED', message: err?.message || 'Registration failed' });
    }
  });

  // Login for Farmer or Admin (Strictly verifies portal & database role)
  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password, portal = 'farmer' } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: 'MISSING_CREDENTIALS', message: 'Email and password are required.' });
        return;
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        res.status(400).json({ error: 'INVALID_EMAIL', message: 'Please enter a valid email address.' });
        return;
      }

      const row = db.prepare(`
        SELECT p.*, r.role
        FROM profiles p
        LEFT JOIN user_roles r ON r.user_id = p.id
        WHERE p.email = ?
      `).get(normalizedEmail) as any;

      if (!row || !verifyPassword(String(password), row.password_hash)) {
        res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' });
        return;
      }

      if (!row.role) {
        res.status(403).json({
          error: 'MISSING_ROLE',
          message: 'Account role record is missing in database. Please contact AgriMitra support.'
        });
        return;
      }

      if (row.account_status !== 'active') {
        res.status(403).json({ error: 'ACCOUNT_SUSPENDED', message: 'This account has been suspended. Contact AgriMitra support.' });
        return;
      }

      if (portal === 'admin' && row.role !== 'admin') {
        res.status(403).json({
          error: 'ADMIN_ACCESS_DENIED',
          message: 'Unauthorized: This account does not have verified Administrator privileges.'
        });
        return;
      }

      if (portal === 'farmer' && row.role === 'admin') {
        res.status(403).json({
          error: 'USE_ADMIN_PORTAL',
          message: 'Administrator accounts must sign in through the Admin Login portal.'
        });
        return;
      }

      const token = createSessionToken(row.id, row.role);
      setSessionCookie(req, res, token);

      if (row.role === 'admin') {
        logAdminAction(row.id, 'ADMIN_LOGIN', 'profiles', row.id, 'Verified admin signed into Admin Console');
      }

      res.json({ token, user: getFarmerBundle(row.id) });
    } catch (err: any) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'LOGIN_FAILED', message: err?.message || 'Login failed' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ success: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const bundle = getFarmerBundle(req.user!.id);
    if (!bundle) {
      res.status(404).json({ error: 'MISSING_PROFILE', message: 'Authenticated user profile not found.' });
      return;
    }
    res.json({ user: bundle });
  });

  // Update Own Profile & Farm Details
  app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    try {
      const userId = req.user!.id;
      const {
        fullName,
        mobileNumber,
        state,
        district,
        village,
        preferredLanguage,
        profilePhotoUrl,
        farmName,
        totalLandArea,
        landMeasurementUnit,
        soilType,
        mainCrops,
        irrigationAvailability,
        taluk,
      } = req.body;

      const normalizedLang =
        preferredLanguage !== undefined && preferredLanguage !== null
          ? normalizeLanguage(preferredLanguage, DEFAULT_LANGUAGE)
          : null;

      db.prepare(`
        UPDATE profiles
        SET full_name = COALESCE(?, full_name),
            mobile_number = COALESCE(?, mobile_number),
            state = COALESCE(?, state),
            district = COALESCE(?, district),
            village = COALESCE(?, village),
            preferred_language = COALESCE(?, preferred_language),
            profile_photo_url = COALESCE(?, profile_photo_url),
            updated_at = datetime('now')
        WHERE id = ?
      `).run(
        fullName ?? null,
        mobileNumber ?? null,
        state ?? null,
        district ?? null,
        village ?? null,
        normalizedLang,
        profilePhotoUrl ?? null,
        userId
      );

      if (req.user!.role === 'farmer') {
        const existingFd = db.prepare('SELECT id FROM farmer_details WHERE user_id = ?').get(userId);
        if (existingFd) {
          db.prepare(`
            UPDATE farmer_details
            SET farm_name = COALESCE(?, farm_name),
                total_land_area = COALESCE(?, total_land_area),
                land_measurement_unit = COALESCE(?, land_measurement_unit),
                soil_type = COALESCE(?, soil_type),
                main_crops = COALESCE(?, main_crops),
                irrigation_availability = COALESCE(?, irrigation_availability),
                taluk = COALESCE(?, taluk),
                updated_at = datetime('now')
            WHERE user_id = ?
          `).run(
            farmName ?? null,
            totalLandArea !== undefined ? Number(totalLandArea) : null,
            landMeasurementUnit ?? null,
            soilType ?? null,
            mainCrops ?? null,
            irrigationAvailability ?? null,
            taluk ?? null,
            userId
          );
        } else {
          db.prepare(`
            INSERT INTO farmer_details (id, user_id, farm_name, total_land_area, land_measurement_unit, soil_type, main_crops, irrigation_availability, taluk)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            generateId('fd'),
            userId,
            farmName || '',
            Number(totalLandArea) || 1,
            landMeasurementUnit || 'Acres',
            soilType || 'Red Sandy Loam',
            mainCrops || '',
            irrigationAvailability || 'Borewell',
            taluk || ''
          );
        }
      }

      res.json({ user: getFarmerBundle(userId) });
    } catch (err: any) {
      res.status(500).json({ error: 'PROFILE_UPDATE_FAILED', message: err?.message });
    }
  });

  // Forgot Password - Step 1: Generate Verification Code
  app.post('/api/auth/forgot-password', (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ error: 'EMAIL_REQUIRED', message: 'Email is required.' });
        return;
      }
      const user = db.prepare('SELECT id, email FROM profiles WHERE email = ?').get(String(email).trim().toLowerCase()) as any;
      if (!user) {
        // Generic response to prevent account enumeration, or return safe confirmation
        res.json({ success: true, message: 'If an account matches this email, a verification code has been issued.' });
        return;
      }

      const resetCode = String(crypto.randomInt(100000, 999999));
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      db.prepare(`
        INSERT INTO password_reset_tokens (id, user_id, reset_code, expires_at)
        VALUES (?, ?, ?, ?)
      `).run(generateId('rst'), user.id, resetCode, expiresAt);

      // In this sandboxed environment without SMTP, return devPreviewCode safely for testing the real reset flow
      res.json({
        success: true,
        message: 'A 6-digit reset verification code has been generated.',
        devVerificationCode: resetCode,
      });
    } catch (err: any) {
      res.status(500).json({ error: 'RESET_REQUEST_FAILED', message: err?.message });
    }
  });

  // Forgot Password - Step 2: Verify Code & Update Password
  app.post('/api/auth/reset-password', (req, res) => {
    try {
      const { email, resetCode, newPassword } = req.body;
      if (!email || !resetCode || !newPassword || String(newPassword).length < 6) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Email, 6-digit code, and password (min 6 chars) are required.' });
        return;
      }

      const user = db.prepare('SELECT id FROM profiles WHERE email = ?').get(String(email).trim().toLowerCase()) as any;
      if (!user) {
        res.status(400).json({ error: 'INVALID_CODE', message: 'Invalid verification code or email.' });
        return;
      }

      const tokenRow = db.prepare(`
        SELECT * FROM password_reset_tokens
        WHERE user_id = ? AND reset_code = ? AND used = 0
        ORDER BY created_at DESC LIMIT 1
      `).get(user.id, String(resetCode).trim()) as any;

      if (!tokenRow || new Date(tokenRow.expires_at).getTime() < Date.now()) {
        res.status(400).json({ error: 'EXPIRED_OR_INVALID_CODE', message: 'Verification code is invalid or expired.' });
        return;
      }

      db.prepare(`UPDATE profiles SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`).run(hashPassword(String(newPassword)), user.id);
      db.prepare(`UPDATE password_reset_tokens SET used = 1 WHERE id = ?`).run(tokenRow.id);

      res.json({ success: true, message: 'Password updated successfully. You may now log in.' });
    } catch (err: any) {
      res.status(500).json({ error: 'PASSWORD_RESET_FAILED', message: err?.message });
    }
  });

  // ==========================================================
  // 2. FARMER DATA RECORDING, PROBLEM REPORTS & NOTIFICATIONS
  // ==========================================================

  // Get farmer's own submitted agricultural problem reports
  app.get('/api/farmer/problems', requireAuth, (req: AuthedRequest, res) => {
    const reports = db.prepare(`
      SELECT * FROM agricultural_problem_reports
      WHERE farmer_id = ?
      ORDER BY created_at DESC
    `).all(req.user!.id);
    res.json({ reports });
  });

  // Submit a new agricultural problem report
  app.post('/api/farmer/problems', requireAuth, (req: AuthedRequest, res) => {
    try {
      const {
        problemCategory,
        cropName,
        problemDescription,
        imageRef = null,
        location,
        reportDate,
        urgencyLevel = 'Medium',
      } = req.body;

      if (!problemCategory || !cropName || !problemDescription || !location) {
        res.status(400).json({ error: 'MISSING_FIELDS', message: 'Category, crop name, description, and location are required.' });
        return;
      }

      const reportId = generateId('rep');
      const dateStr = reportDate || new Date().toISOString().slice(0, 10);
      const priority = urgencyLevel === 'Critical' ? 'Urgent' : urgencyLevel === 'High' ? 'High' : urgencyLevel === 'Low' ? 'Low' : 'Normal';

      db.prepare(`
        INSERT INTO agricultural_problem_reports
        (id, farmer_id, problem_category, crop_name, problem_description, image_ref, location, report_date, urgency_level, status, priority)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Submitted', ?)
      `).run(reportId, req.user!.id, problemCategory, cropName, problemDescription, imageRef, location, dateStr, urgencyLevel, priority);

      const created = db.prepare('SELECT * FROM agricultural_problem_reports WHERE id = ?').get(reportId);
      res.status(201).json({ report: created });
    } catch (err: any) {
      res.status(500).json({ error: 'REPORT_SUBMIT_FAILED', message: err?.message });
    }
  });

  // Get farmer's own Soil Health Analysis history
  app.get('/api/farmer/soil-analysis', requireAuth, (req: AuthedRequest, res) => {
    const soils = db.prepare(`
      SELECT * FROM soil_analysis_history
      WHERE farmer_id = ?
      ORDER BY analysis_date DESC LIMIT 20
    `).all(req.user!.id);
    res.json({ soils });
  });

  // Record Soil Health Analysis run
  app.post('/api/farmer/soil-analysis', requireAuth, (req: AuthedRequest, res) => {
    try {
      const {
        soilType = 'Red Sandy Loam',
        soilPh,
        nitrogenLevel,
        phosphorusLevel,
        potassiumLevel,
        organicCarbon = 0.55,
        ec = 0.4,
        soilAnalysisResult,
      } = req.body;

      const id = generateId('soil');
      db.prepare(`
        INSERT INTO soil_analysis_history
        (id, farmer_id, soil_type, soil_ph, nitrogen_level, phosphorus_level, potassium_level, organic_carbon, ec, soil_analysis_result)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        req.user!.id,
        soilType,
        Number(soilPh) || 6.5,
        Number(nitrogenLevel) || 260,
        Number(phosphorusLevel) || 18,
        Number(potassiumLevel) || 240,
        Number(organicCarbon) || 0.55,
        Number(ec) || 0.4,
        String(soilAnalysisResult || 'Completed')
      );
      const savedRecord = db.prepare('SELECT * FROM soil_analysis_history WHERE id = ?').get(id);
      res.status(201).json({ id, success: true, record: savedRecord });
    } catch (err: any) {
      res.status(500).json({ error: 'SOIL_SAVE_FAILED', message: err?.message });
    }
  });

  // Get authenticated farmer's own history summary (strictly scoped to req.user.id)
  app.get('/api/farmer/history', requireAuth, (req: AuthedRequest, res) => {
    const uid = req.user!.id;
    const diseases = db.prepare('SELECT * FROM disease_detection_history WHERE farmer_id = ? ORDER BY detection_date DESC LIMIT 20').all(uid);
    const pests = db.prepare('SELECT * FROM pest_detection_history WHERE farmer_id = ? ORDER BY detection_date DESC LIMIT 20').all(uid);
    const soils = db.prepare('SELECT * FROM soil_analysis_history WHERE farmer_id = ? ORDER BY analysis_date DESC LIMIT 20').all(uid);
    const crops = db.prepare('SELECT * FROM crop_recommendation_history WHERE farmer_id = ? ORDER BY recommendation_date DESC LIMIT 20').all(uid);
    const reports = db.prepare('SELECT * FROM agricultural_problem_reports WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 20').all(uid);
    res.json({ diseases, pests, soils, crops, reports });
  });

  // Farmer Notifications (Own + Broadcasts)
  app.get('/api/farmer/notifications', requireAuth, (req: AuthedRequest, res) => {
    const rows = db.prepare(`
      SELECT * FROM notifications
      WHERE recipient_user_id IS NULL OR recipient_user_id = ?
      ORDER BY created_at DESC LIMIT 50
    `).all(req.user!.id);
    res.json({ notifications: rows });
  });

  app.patch('/api/farmer/notifications/:id/read', requireAuth, (req: AuthedRequest, res) => {
    db.prepare(`
      UPDATE notifications SET is_read = 1
      WHERE id = ? AND (recipient_user_id = ? OR recipient_user_id IS NULL)
    `).run(req.params.id, req.user!.id);
    res.json({ success: true });
  });

  // Farmer Completed Orders & Product/Company Reviews
  app.get('/api/farmer/reviewable-orders', requireAuth, (req: AuthedRequest, res) => {
    try {
      const lang = req.query.lang || req.user!.preferred_language || 'en';
      const data = getFarmerReviewableOrders(req.user!.id, lang);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: 'REVIEWS_FETCH_FAILED', message: err?.message });
    }
  });

  app.post('/api/farmer/reviews', requireAuth, (req: AuthedRequest, res) => {
    try {
      const result = submitFarmerReview({
        farmerId: req.user!.id,
        orderId: req.body?.orderId,
        companyId: req.body?.companyId,
        productId: req.body?.productId,
        productRating: req.body?.productRating,
        companyRating: req.body?.companyRating,
        serviceRating: req.body?.serviceRating,
        deliveryRating: req.body?.deliveryRating,
        communicationRating: req.body?.communicationRating,
        qualityRating: req.body?.qualityRating,
        packagingRating: req.body?.packagingRating,
        feedbackTitle: req.body?.feedbackTitle,
        feedbackText: req.body?.feedbackText,
        issueCategory: req.body?.issueCategory,
      });
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'REVIEW_SUBMIT_FAILED', message: err?.message });
    }
  });

  app.patch('/api/farmer/reviews/:id', requireAuth, (req: AuthedRequest, res) => {
    try {
      const result = updateFarmerReview({
        reviewId: req.params.id,
        farmerId: req.user!.id,
        productRating: req.body?.productRating,
        companyRating: req.body?.companyRating,
        serviceRating: req.body?.serviceRating,
        deliveryRating: req.body?.deliveryRating,
        communicationRating: req.body?.communicationRating,
        qualityRating: req.body?.qualityRating,
        packagingRating: req.body?.packagingRating,
        feedbackTitle: req.body?.feedbackTitle,
        feedbackText: req.body?.feedbackText,
        issueCategory: req.body?.issueCategory,
      });
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'REVIEW_UPDATE_FAILED', message: err?.message });
    }
  });

  app.post('/api/farmer/reviews/:id/report', requireAuth, (req: AuthedRequest, res) => {
    try {
      const result = reportReviewForInvestigation({
        reviewId: req.params.id,
        reporterId: req.user!.id,
        reason: String(req.body?.reason || ''),
      });
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'REVIEW_REPORT_FAILED', message: err?.message });
    }
  });

  // ==========================================================
  // 3. GEMINI AI VISION & CHATBOT ENDPOINTS (Preserved + DB Logging)
  // ==========================================================

  app.post('/api/gemini/chat', async (req: AuthedRequest, res) => {
    try {
      const { message, history, lang, language, saveConsent = true, questionCategory = 'General Agronomy' } = req.body;
      const targetLang = normalizeLanguage(lang || language, DEFAULT_LANGUAGE);
      const result = await geminiService.askFarmingChatbot(message, history || [], targetLang);

      // Respect user consent before storing AI assistant question
      if (req.user && saveConsent && message) {
        db.prepare(`
          INSERT INTO farmer_questions (id, farmer_id, question_category, submitted_question, ai_response, consent_given)
          VALUES (?, ?, ?, ?, ?, 1)
        `).run(generateId('q'), req.user.id, String(questionCategory), String(message), String(result.reply || ''));
      }

      res.json(result);
    } catch (err: any) {
      console.error('Error in /api/gemini/chat:', err);
      res.status(500).json({ error: 'CHAT_FAILED', reply: err?.message || 'Chat service error' });
    }
  });

  app.post('/api/gemini/disease-detect', async (req: AuthedRequest, res) => {
    try {
      const { imageBase64, mimeType, userNotes, lang, language } = req.body;
      const targetLang = normalizeLanguage(lang || language, DEFAULT_LANGUAGE);
      const result = await geminiService.detectPlantDisease(imageBase64, mimeType, userNotes, targetLang);

      if (req.user && result && !result.error && result.detectedDisease) {
        const treatmentStr = Array.isArray(result.recommendedTreatment)
          ? result.recommendedTreatment.join(' | ')
          : String(result.recommendedTreatment || '');
        db.prepare(`
          INSERT INTO disease_detection_history (id, farmer_id, crop_name, image_ref, detected_disease, confidence_level, ai_analysis, treatment_recommendation)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          generateId('dis'),
          req.user.id,
          String(result.cropName || 'Crop'),
          imageBase64 ? String(imageBase64).slice(0, 250000) : null,
          String(result.detectedDisease),
          String(result.confidenceLevel || ''),
          String(result.diseaseDescription || ''),
          treatmentStr
        );
      }

      res.json(result);
    } catch (err: any) {
      console.error('Error in /api/gemini/disease-detect:', err);
      res.status(500).json({ error: 'ANALYSIS_FAILED', message: err?.message || 'Disease detection failed' });
    }
  });

  app.post('/api/gemini/pest-detect', async (req: AuthedRequest, res) => {
    try {
      const { imageBase64, mimeType, lang, language } = req.body;
      const targetLang = normalizeLanguage(lang || language, DEFAULT_LANGUAGE);
      const result = await geminiService.detectPest(imageBase64, mimeType, targetLang);

      if (req.user && result && !result.error && result.pestName) {
        const cropStr = Array.isArray(result.affectedCrops) ? result.affectedCrops.join(', ') : 'Field Crop';
        db.prepare(`
          INSERT INTO pest_detection_history (id, farmer_id, crop_name, pest_name, image_ref, ai_analysis)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(
          generateId('pest'),
          req.user.id,
          cropStr,
          String(result.pestName),
          imageBase64 ? String(imageBase64).slice(0, 250000) : null,
          String(result.damageDescription || '')
        );
      }

      res.json(result);
    } catch (err: any) {
      console.error('Error in /api/gemini/pest-detect:', err);
      res.status(500).json({ error: 'ANALYSIS_FAILED', message: err?.message || 'Pest detection failed' });
    }
  });

  app.post('/api/gemini/soil-image', async (req: AuthedRequest, res) => {
    try {
      const { imageBase64, mimeType, lang, language } = req.body;
      const targetLang = normalizeLanguage(lang || language, DEFAULT_LANGUAGE);
      const result = await geminiService.analyzeSoilVisual(imageBase64, mimeType, targetLang);

      if (req.user && result && !result.error && result.visibleTexture) {
        db.prepare(`
          INSERT INTO soil_analysis_history
          (id, farmer_id, soil_type, soil_ph, nitrogen_level, phosphorus_level, potassium_level, organic_carbon, ec, soil_analysis_result)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          generateId('soil'),
          req.user.id,
          String(result.visibleTexture),
          6.5,
          0,
          0,
          0,
          0.5,
          0.4,
          `[Visual Soil Scan] ${result.moistureState || ''} — ${result.visualObservation || result.colorObservation || 'Visual analysis saved'}`.slice(0, 1000)
        );
      }

      res.json(result);
    } catch (err: any) {
      console.error('Error in /api/gemini/soil-image:', err);
      res.status(500).json({ error: 'ANALYSIS_FAILED', message: err?.message || 'Soil image analysis failed' });
    }
  });

  app.post('/api/gemini/growth-monitor', async (req, res) => {
    try {
      const { imageBase64, mimeType, cropName, previousStage, lang, language } = req.body;
      const targetLang = normalizeLanguage(lang || language, DEFAULT_LANGUAGE);
      const result = await geminiService.monitorGrowth(imageBase64, mimeType, cropName, previousStage, targetLang);
      res.json(result);
    } catch (err: any) {
      console.error('Error in /api/gemini/growth-monitor:', err);
      res.status(500).json({ error: 'ANALYSIS_FAILED', message: err?.message || 'Growth monitoring failed' });
    }
  });

  app.post('/api/gemini/crop-recommend', async (req: AuthedRequest, res) => {
    try {
      const targetLang = normalizeLanguage(req.body.lang || req.body.language, DEFAULT_LANGUAGE);
      const result = await geminiService.recommendCrops(req.body, targetLang);

      if (req.user && result && Array.isArray(result.crops) && result.crops.length > 0) {
        const soilInfo = `${req.body.soilType || ''}, pH ${req.body.soilPh || ''}, N:${req.body.nitrogen || ''} P:${req.body.phosphorus || ''} K:${req.body.potassium || ''}`;
        const recCrops = result.crops.map((c: any) => c.cropName).join(', ');
        db.prepare(`
          INSERT INTO crop_recommendation_history (id, farmer_id, soil_info, location, recommended_crops)
          VALUES (?, ?, ?, ?, ?)
        `).run(generateId('crop'), req.user.id, soilInfo, String(req.body.district || 'Karnataka'), recCrops);
      }

      res.json(result);
    } catch (err: any) {
      console.error('Error in /api/gemini/crop-recommend:', err);
      res.status(500).json({ error: 'RECOMMENDATION_FAILED', message: err?.message });
    }
  });

  app.post('/api/gemini/yield-predict', async (req, res) => {
    try {
      const targetLang = normalizeLanguage(req.body.lang || req.body.language, DEFAULT_LANGUAGE);
      const result = await geminiService.predictYield(req.body, targetLang);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'YIELD_FAILED', message: err?.message });
    }
  });

  app.post('/api/gemini/water-requirement', async (req, res) => {
    try {
      const targetLang = normalizeLanguage(req.body.lang || req.body.language, DEFAULT_LANGUAGE);
      const result = await geminiService.predictWater(req.body, targetLang);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'WATER_PREDICTION_FAILED', message: err?.message });
    }
  });

  app.post('/api/gemini/fertilizer-ai', async (req, res) => {
    try {
      const targetLang = normalizeLanguage(req.body.lang || req.body.language, DEFAULT_LANGUAGE);
      const result = await geminiService.recommendFertilizerAI(req.body, targetLang);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'FERTILIZER_AI_FAILED', message: err?.message });
    }
  });

  app.post('/api/gemini/tts', async (req, res) => {
    try {
      const { text, lang, language } = req.body || {};
      if (!text || !String(text).trim()) {
        res.status(400).json({ error: 'EMPTY_TEXT', message: 'Text is required for speech synthesis.' });
        return;
      }
      const targetLang = normalizeLanguage(lang || language, DEFAULT_LANGUAGE);
      const result = await geminiService.generateSpeechAudio(String(text), targetLang);
      if ('error' in result && result.error) {
        res.status(result.error === 'EMPTY_TEXT' ? 400 : 503).json(result);
        return;
      }
      res.json(result);
    } catch (err: any) {
      console.error('Error in /api/gemini/tts:', err);
      res.status(500).json({ error: 'TTS_FAILED', message: err?.message || 'Speech synthesis error' });
    }
  });

  // ==========================================================
  // 4. ADMIN DASHBOARD API ROUTES (Strictly Verified Admin Role)
  // ==========================================================

  // A. Overview Statistics (100% Real SQL Aggregations)
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const totalFarmers = (db.prepare(`SELECT COUNT(*) as c FROM user_roles WHERE role = 'farmer'`).get() as any).c;
    const totalActiveUsers = (db.prepare(`SELECT COUNT(*) as c FROM profiles p JOIN user_roles r ON r.user_id = p.id WHERE p.account_status = 'active' AND r.role = 'farmer'`).get() as any).c;
    const totalProblems = (db.prepare(`SELECT COUNT(*) as c FROM agricultural_problem_reports`).get() as any).c;
    const pendingProblems = (db.prepare(`SELECT COUNT(*) as c FROM agricultural_problem_reports WHERE status = 'Submitted'`).get() as any).c;
    const underReviewProblems = (db.prepare(`SELECT COUNT(*) as c FROM agricultural_problem_reports WHERE status = 'Under Review'`).get() as any).c;
    const inProgressProblems = (db.prepare(`SELECT COUNT(*) as c FROM agricultural_problem_reports WHERE status = 'In Progress'`).get() as any).c;
    const resolvedProblems = (db.prepare(`SELECT COUNT(*) as c FROM agricultural_problem_reports WHERE status = 'Resolved'`).get() as any).c;
    const totalDiseaseRequests = (db.prepare(`SELECT COUNT(*) as c FROM disease_detection_history`).get() as any).c;
    const totalPestRequests = (db.prepare(`SELECT COUNT(*) as c FROM pest_detection_history`).get() as any).c;
    const totalSoilRequests = (db.prepare(`SELECT COUNT(*) as c FROM soil_analysis_history`).get() as any).c;

    const recentProblems = db.prepare(`
      SELECT r.id, r.problem_category, r.crop_name, r.location, r.urgency_level, r.status, r.created_at, p.full_name as farmer_name
      FROM agricultural_problem_reports r
      JOIN profiles p ON p.id = r.farmer_id
      ORDER BY r.created_at DESC LIMIT 6
    `).all();

    const recentLogs = db.prepare(`
      SELECT l.*, p.full_name as admin_name
      FROM admin_activity_logs l
      JOIN profiles p ON p.id = l.admin_id
      ORDER BY l.created_at DESC LIMIT 8
    `).all();

    res.json({
      stats: {
        totalFarmers,
        totalActiveUsers,
        totalProblems,
        pendingProblems,
        underReviewProblems,
        inProgressProblems,
        resolvedProblems,
        totalDiseaseRequests,
        totalPestRequests,
        totalSoilRequests,
      },
      recentProblems,
      recentLogs,
    });
  });

  // B. Farmer Management (Never returns password_hash)
  app.get('/api/admin/farmers', requireAdmin, (req, res) => {
    const search = String(req.query.search || '').trim().toLowerCase();
    const district = String(req.query.district || '').trim();
    const village = String(req.query.village || '').trim().toLowerCase();

    const rows = db.prepare(`
      SELECT p.id, p.email, p.full_name, p.mobile_number, p.state, p.district, p.village,
             p.preferred_language, p.profile_photo_url, p.account_status, p.created_at,
             fd.farm_name, fd.total_land_area, fd.land_measurement_unit, fd.soil_type, fd.main_crops, fd.irrigation_availability, fd.taluk,
             (SELECT COUNT(*) FROM agricultural_problem_reports apr WHERE apr.farmer_id = p.id) as problems_count,
             (SELECT COUNT(*) FROM disease_detection_history ddh WHERE ddh.farmer_id = p.id) as disease_scans_count,
             (SELECT COUNT(*) FROM pest_detection_history pdh WHERE pdh.farmer_id = p.id) as pest_scans_count,
             (SELECT COUNT(*) FROM soil_analysis_history sah WHERE sah.farmer_id = p.id) as soil_tests_count
      FROM profiles p
      INNER JOIN user_roles r ON r.user_id = p.id AND r.role = 'farmer'
      LEFT JOIN farmer_details fd ON fd.user_id = p.id
      ORDER BY p.created_at DESC
    `).all() as any[];

    const filtered = rows.filter((f) => {
      if (district && f.district !== district) return false;
      if (village && !String(f.village || '').toLowerCase().includes(village)) return false;
      if (search) {
        const hay = `${f.full_name} ${f.email} ${f.mobile_number} ${f.village} ${f.district}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    res.json({ farmers: filtered });
  });

  app.get('/api/admin/farmers/:id', requireAdmin, (req, res) => {
    const uid = req.params.id;
    const farmer = db.prepare(`
      SELECT p.id, p.email, p.full_name, p.mobile_number, p.state, p.district, p.village,
             p.preferred_language, p.profile_photo_url, p.account_status, p.created_at,
             fd.farm_name, fd.total_land_area, fd.land_measurement_unit, fd.soil_type, fd.main_crops, fd.irrigation_availability, fd.taluk
      FROM profiles p
      INNER JOIN user_roles r ON r.user_id = p.id AND r.role = 'farmer'
      LEFT JOIN farmer_details fd ON fd.user_id = p.id
      WHERE p.id = ?
    `).get(uid);

    if (!farmer) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Farmer not found.' });
      return;
    }

    const problems = db.prepare('SELECT * FROM agricultural_problem_reports WHERE farmer_id = ? ORDER BY created_at DESC').all(uid);
    const diseaseCount = (db.prepare('SELECT COUNT(*) as c FROM disease_detection_history WHERE farmer_id = ?').get(uid) as any).c;
    const pestCount = (db.prepare('SELECT COUNT(*) as c FROM pest_detection_history WHERE farmer_id = ?').get(uid) as any).c;
    const soilCount = (db.prepare('SELECT COUNT(*) as c FROM soil_analysis_history WHERE farmer_id = ?').get(uid) as any).c;
    const cropCount = (db.prepare('SELECT COUNT(*) as c FROM crop_recommendation_history WHERE farmer_id = ?').get(uid) as any).c;
    const questionCount = (db.prepare('SELECT COUNT(*) as c FROM farmer_questions WHERE farmer_id = ?').get(uid) as any).c;

    res.json({
      farmer,
      problems,
      usageStats: { diseaseCount, pestCount, soilCount, cropCount, questionCount },
    });
  });

  app.patch('/api/admin/farmers/:id/status', requireAdmin, (req: AuthedRequest, res) => {
    const { accountStatus } = req.body;
    if (!['active', 'suspended'].includes(accountStatus)) {
      res.status(400).json({ error: 'INVALID_STATUS' });
      return;
    }
    db.prepare(`UPDATE profiles SET account_status = ?, updated_at = datetime('now') WHERE id = ?`).run(accountStatus, req.params.id);
    logAdminAction(req.user!.id, 'UPDATE_FARMER_STATUS', 'profiles', req.params.id, `Changed account status to ${accountStatus}`);
    res.json({ success: true });
  });

  // C. Farmers' Agricultural Problems Monitoring
  app.get('/api/admin/problems', requireAdmin, (req, res) => {
    const category = String(req.query.category || '').trim();
    const status = String(req.query.status || '').trim();
    const location = String(req.query.location || '').trim().toLowerCase();
    const dateFrom = String(req.query.dateFrom || '').trim();
    const dateTo = String(req.query.dateTo || '').trim();

    const rows = db.prepare(`
      SELECT apr.*, p.full_name as farmer_name, p.email as farmer_email, p.mobile_number as farmer_mobile, p.district as farmer_district
      FROM agricultural_problem_reports apr
      INNER JOIN profiles p ON p.id = apr.farmer_id
      ORDER BY apr.created_at DESC
    `).all() as any[];

    const filtered = rows.filter((r) => {
      if (category && category !== 'All' && r.problem_category !== category) return false;
      if (status && status !== 'All' && r.status !== status) return false;
      if (location && !`${r.location} ${r.farmer_district}`.toLowerCase().includes(location)) return false;
      if (dateFrom && r.report_date < dateFrom) return false;
      if (dateTo && r.report_date > dateTo) return false;
      return true;
    });

    res.json({ problems: filtered });
  });

  app.get('/api/admin/problems/:id', requireAdmin, (req, res) => {
    const report = db.prepare(`
      SELECT apr.*, p.full_name as farmer_name, p.email as farmer_email, p.mobile_number as farmer_mobile, p.district as farmer_district, p.village as farmer_village
      FROM agricultural_problem_reports apr
      INNER JOIN profiles p ON p.id = apr.farmer_id
      WHERE apr.id = ?
    `).get(req.params.id);

    if (!report) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Report not found.' });
      return;
    }

    const notes = db.prepare(`
      SELECT n.*, p.full_name as admin_name
      FROM admin_notes n
      INNER JOIN profiles p ON p.id = n.admin_id
      WHERE n.report_id = ?
      ORDER BY n.created_at DESC
    `).all(req.params.id);

    res.json({ report, notes });
  });

  app.patch('/api/admin/problems/:id', requireAdmin, (req: AuthedRequest, res) => {
    try {
      const reportId = req.params.id;
      const existing = db.prepare('SELECT * FROM agricultural_problem_reports WHERE id = ?').get(reportId) as any;
      if (!existing) {
        res.status(404).json({ error: 'NOT_FOUND', message: 'Report not found.' });
        return;
      }

      const { status, priority, adminResponse, noteText } = req.body;

      db.prepare(`
        UPDATE agricultural_problem_reports
        SET status = COALESCE(?, status),
            priority = COALESCE(?, priority),
            admin_response = COALESCE(?, admin_response),
            updated_at = datetime('now')
        WHERE id = ?
      `).run(status ?? null, priority ?? null, adminResponse ?? null, reportId);

      if (noteText && String(noteText).trim()) {
        db.prepare(`
          INSERT INTO admin_notes (id, report_id, admin_id, note_text)
          VALUES (?, ?, ?, ?)
        `).run(generateId('note'), reportId, req.user!.id, String(noteText).trim());
      }

      // Notify corresponding farmer in-app
      const newStatus = status || existing.status;
      const notifMsgEn = adminResponse
        ? `Status: ${newStatus}. Admin guidance: ${adminResponse}`
        : `Your "${existing.problem_category}" report for ${existing.crop_name} was updated to "${newStatus}".`;
      const notifMsgKn = adminResponse
        ? `ಸ್ಥಿತಿ: ${newStatus}. ತಜ್ಞರ ಸಲಹೆ: ${adminResponse}`
        : `${existing.crop_name} ಕುರಿತ ನಿಮ್ಮ ವರದಿಯ ಸ್ಥಿತಿ "${newStatus}" ಗೆ ಬದಲಾಗಿದೆ.`;

      db.prepare(`
        INSERT INTO notifications (id, recipient_user_id, sender_admin_id, category, title_en, title_kn, message_en, message_kn, action_feature, related_report_id)
        VALUES (?, ?, ?, 'scheme', ?, ?, ?, ?, 'report-problem', ?)
      `).run(
        generateId('notif'),
        existing.farmer_id,
        req.user!.id,
        `Problem Report Update (${existing.crop_name})`,
        `ಸಮಸ್ಯೆ ವರದಿ ನವೀಕರಣ (${existing.crop_name})`,
        notifMsgEn,
        notifMsgKn,
        reportId
      );

      logAdminAction(
        req.user!.id,
        'UPDATE_PROBLEM_REPORT',
        'agricultural_problem_reports',
        reportId,
        `Updated status=${newStatus}, priority=${priority || existing.priority}`
      );

      const updated = db.prepare('SELECT * FROM agricultural_problem_reports WHERE id = ?').get(reportId);
      const notes = db.prepare(`
        SELECT n.*, p.full_name as admin_name
        FROM admin_notes n INNER JOIN profiles p ON p.id = n.admin_id
        WHERE n.report_id = ? ORDER BY n.created_at DESC
      `).all(reportId);

      res.json({ report: updated, notes });
    } catch (err: any) {
      res.status(500).json({ error: 'UPDATE_FAILED', message: err?.message });
    }
  });

  // E. Disease, Pest & Soil Monitoring (Admin Only)
  app.get('/api/admin/disease-monitoring', requireAdmin, (_req, res) => {
    const records = db.prepare(`
      SELECT d.*, p.full_name as farmer_name, p.district as farmer_district, p.village as farmer_village
      FROM disease_detection_history d
      INNER JOIN profiles p ON p.id = d.farmer_id
      ORDER BY d.detection_date DESC
    `).all();
    res.json({ records });
  });

  app.get('/api/admin/pest-monitoring', requireAdmin, (_req, res) => {
    const records = db.prepare(`
      SELECT ph.*, p.full_name as farmer_name, p.district as farmer_district, p.village as farmer_village
      FROM pest_detection_history ph
      INNER JOIN profiles p ON p.id = ph.farmer_id
      ORDER BY ph.detection_date DESC
    `).all();
    res.json({ records });
  });

  app.get('/api/admin/soil-monitoring', requireAdmin, (_req, res) => {
    const records = db.prepare(`
      SELECT s.*, p.full_name as farmer_name, p.district as farmer_district, p.village as farmer_village
      FROM soil_analysis_history s
      INNER JOIN profiles p ON p.id = s.farmer_id
      ORDER BY s.analysis_date DESC
    `).all();
    res.json({ records });
  });

  // D. AI Agricultural Problem Analytics (Grounded strictly in SQL DB records)
  app.get('/api/admin/analytics', requireAdmin, async (req, res) => {
    const lang = normalizeLanguage(req.query.lang, DEFAULT_LANGUAGE);
    const dateFrom = String(req.query.dateFrom || '').trim();
    const dateTo = String(req.query.dateTo || '').trim();

    const whereClauses: string[] = [];
    const params: any[] = [];
    if (dateFrom) {
      whereClauses.push('report_date >= ?');
      params.push(dateFrom);
    }
    if (dateTo) {
      whereClauses.push('report_date <= ?');
      params.push(dateTo);
    }
    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const reports = db.prepare(`
      SELECT apr.*, p.district as farmer_district
      FROM agricultural_problem_reports apr
      JOIN profiles p ON p.id = apr.farmer_id
      ${whereSql}
    `).all(...params) as any[];

    const byCategoryMap: Record<string, number> = {};
    const byDistrictMap: Record<string, number> = {};
    const byCropMap: Record<string, number> = {};
    const byMonthMap: Record<string, number> = {};

    let minDate = '';
    let maxDate = '';

    for (const r of reports) {
      byCategoryMap[r.problem_category] = (byCategoryMap[r.problem_category] || 0) + 1;
      const dist = r.farmer_district || r.location;
      byDistrictMap[dist] = (byDistrictMap[dist] || 0) + 1;
      byCropMap[r.crop_name] = (byCropMap[r.crop_name] || 0) + 1;
      const monthKey = String(r.report_date || r.created_at).slice(0, 7);
      byMonthMap[monthKey] = (byMonthMap[monthKey] || 0) + 1;

      const dStr = String(r.report_date || r.created_at).slice(0, 10);
      if (!minDate || dStr < minDate) minDate = dStr;
      if (!maxDate || dStr > maxDate) maxDate = dStr;
    }

    const byCategory = Object.entries(byCategoryMap).map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count);
    const byDistrict = Object.entries(byDistrictMap).map(([district, count]) => ({ district, count })).sort((a, b) => b.count - a.count);
    const byCrop = Object.entries(byCropMap).map(([crop, count]) => ({ crop, count })).sort((a, b) => b.count - a.count);
    const byMonth = Object.entries(byMonthMap).map(([month, count]) => ({ month, count })).sort((a, b) => a.month.localeCompare(b.month));

    const topDiseases = db.prepare(`
      SELECT detected_disease as disease, COUNT(*) as count
      FROM disease_detection_history
      GROUP BY detected_disease ORDER BY count DESC LIMIT 6
    `).all() as Array<{ disease: string; count: number }>;

    const topPests = db.prepare(`
      SELECT pest_name as pest, COUNT(*) as count
      FROM pest_detection_history
      GROUP BY pest_name ORDER BY count DESC LIMIT 6
    `).all() as Array<{ pest: string; count: number }>;

    const soilIssues = db.prepare(`
      SELECT soil_type, AVG(soil_ph) as avg_ph, COUNT(*) as count
      FROM soil_analysis_history
      GROUP BY soil_type ORDER BY count DESC
    `).all();

    const commonQuestions = db.prepare(`
      SELECT question_category as category, submitted_question as question, created_at
      FROM farmer_questions
      WHERE consent_given = 1
      ORDER BY created_at DESC LIMIT 8
    `).all() as Array<{ category: string; question: string; created_at: string }>;

    const aiObservation = await generateAiAnalyticsSummary(
      {
        totalReportsAnalyzed: reports.length,
        dateRangeStart: dateFrom || minDate || 'All Time',
        dateRangeEnd: dateTo || maxDate || new Date().toISOString().slice(0, 10),
        byCategory,
        byDistrict,
        byCrop,
        topDiseases,
        topPests,
        commonQuestions: commonQuestions.map(q => ({ category: q.category, question: q.question })),
      },
      lang
    );

    res.json({
      totalReportsAnalyzed: reports.length,
      dateRange: {
        start: dateFrom || minDate || 'N/A',
        end: dateTo || maxDate || 'N/A',
      },
      byCategory,
      byDistrict,
      byCrop,
      byMonth,
      topDiseases,
      topPests,
      soilIssues,
      commonQuestions,
      aiObservation,
    });
  });

  // F. Farmer Communication & Broadcast Notifications
  app.post('/api/admin/notifications/broadcast', requireAdmin, (req: AuthedRequest, res) => {
    try {
      const {
        targetMode = 'all',
        recipientUserIds = [],
        category = 'general',
        titleEn,
        titleKn,
        messageEn,
        messageKn,
        actionFeature = null,
      } = req.body;

      if (!titleEn || !messageEn) {
        res.status(400).json({ error: 'MISSING_FIELDS', message: 'Title and message are required.' });
        return;
      }

      const tKn = titleKn || titleEn;
      const mKn = messageKn || messageEn;

      if (targetMode === 'all') {
        const id = generateId('notif');
        db.prepare(`
          INSERT INTO notifications (id, recipient_user_id, sender_admin_id, category, title_en, title_kn, message_en, message_kn, action_feature)
          VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, req.user!.id, category, titleEn, tKn, messageEn, mKn, actionFeature);

        logAdminAction(req.user!.id, 'BROADCAST_ALL', 'notifications', id, `Sent "${titleEn}" to all farmers`);
      } else if (Array.isArray(recipientUserIds) && recipientUserIds.length > 0) {
        for (const uid of recipientUserIds) {
          const id = generateId('notif');
          db.prepare(`
            INSERT INTO notifications (id, recipient_user_id, sender_admin_id, category, title_en, title_kn, message_en, message_kn, action_feature)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(id, uid, req.user!.id, category, titleEn, tKn, messageEn, mKn, actionFeature);
        }
        logAdminAction(req.user!.id, 'NOTIFY_SELECTED', 'notifications', `${recipientUserIds.length}_farmers`, `Sent "${titleEn}" to ${recipientUserIds.length} farmer(s)`);
      } else {
        res.status(400).json({ error: 'NO_RECIPIENTS', message: 'Select at least one farmer or broadcast to all.' });
        return;
      }

      res.status(201).json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: 'BROADCAST_FAILED', message: err?.message });
    }
  });

  app.get('/api/admin/notifications', requireAdmin, (_req, res) => {
    const notifications = db.prepare(`
      SELECT n.*, p.full_name as recipient_name
      FROM notifications n
      LEFT JOIN profiles p ON p.id = n.recipient_user_id
      ORDER BY n.created_at DESC LIMIT 60
    `).all();
    const activityLogs = db.prepare(`
      SELECT l.*, p.full_name as admin_name
      FROM admin_activity_logs l
      JOIN profiles p ON p.id = l.admin_id
      ORDER BY l.created_at DESC LIMIT 60
    `).all();
    res.json({ notifications, activityLogs });
  });

  // G. Report CSV Export
  app.get('/api/admin/reports/export', requireAdmin, (req: AuthedRequest, res) => {
    const category = String(req.query.category || '').trim();
    const location = String(req.query.location || '').trim().toLowerCase();
    const dateFrom = String(req.query.dateFrom || '').trim();
    const dateTo = String(req.query.dateTo || '').trim();

    const rows = db.prepare(`
      SELECT apr.id, p.full_name as farmer_name, p.email, p.mobile_number, apr.location,
             apr.crop_name, apr.problem_category, apr.urgency_level, apr.priority, apr.status,
             apr.report_date, apr.problem_description, apr.admin_response, apr.created_at
      FROM agricultural_problem_reports apr
      JOIN profiles p ON p.id = apr.farmer_id
      ORDER BY apr.created_at DESC
    `).all() as any[];

    const filtered = rows.filter((r) => {
      if (category && category !== 'All' && r.problem_category !== category) return false;
      if (location && !String(r.location).toLowerCase().includes(location)) return false;
      if (dateFrom && r.report_date < dateFrom) return false;
      if (dateTo && r.report_date > dateTo) return false;
      return true;
    });

    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Report ID', 'Farmer Name', 'Email', 'Mobile', 'Location', 'Crop', 'Category', 'Urgency', 'Priority', 'Status', 'Report Date', 'Description', 'Admin Response'];
    const csvLines = [headers.join(',')];
    for (const r of filtered) {
      csvLines.push([
        esc(r.id),
        esc(r.farmer_name),
        esc(r.email),
        esc(r.mobile_number),
        esc(r.location),
        esc(r.crop_name),
        esc(r.problem_category),
        esc(r.urgency_level),
        esc(r.priority),
        esc(r.status),
        esc(r.report_date),
        esc(r.problem_description),
        esc(r.admin_response),
      ].join(','));
    }

    logAdminAction(req.user!.id, 'EXPORT_CSV', 'agricultural_problem_reports', 'csv_export', `Exported ${filtered.length} problem reports`);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="agrimitra_problem_reports_${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(csvLines.join('\n'));
  });

  // ==================================================
  // ADMIN ENTERPRISE MODULES (Protected by requireAdmin)
  // ==================================================

  // H.1 Regional Agricultural Demand Prediction
  app.get('/api/admin/demand-prediction', requireAdmin, async (req, res) => {
    try {
      const district = String(req.query.district || '');
      const category = String(req.query.category || 'All');
      const season = String(req.query.season || 'Kharif');
      const lang = String(req.query.lang || 'en');
      const data = await getRegionalDemandPrediction({ district, category, season, lang });
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: 'DEMAND_PREDICTION_FAILED', message: err?.message || 'Unable to compute regional demand.' });
    }
  });

  // H.2 Digital Agreement Signing & Lifecycle History
  app.get('/api/admin/agreements', requireAdmin, (_req, res) => {
    try {
      res.json(getAgreementsBundle());
    } catch (err: any) {
      res.status(500).json({ error: 'AGREEMENTS_LOAD_FAILED', message: err?.message });
    }
  });

  app.post('/api/admin/agreements', requireAdmin, (req: AuthedRequest, res) => {
    try {
      const {
        companyId,
        agreementYear,
        annualFee,
        commissionPercent,
        referralFeePerOrder,
        termsSummary,
        effectiveFrom,
        effectiveTo,
      } = req.body || {};

      const result = createCompanyAgreement({
        companyId: String(companyId || ''),
        agreementYear: Number(agreementYear),
        annualFee: Number(annualFee),
        commissionPercent: Number(commissionPercent),
        referralFeePerOrder: Number(referralFeePerOrder),
        termsSummary: String(termsSummary || ''),
        effectiveFrom: String(effectiveFrom || ''),
        effectiveTo: String(effectiveTo || ''),
        adminId: req.user!.id,
        adminName: req.user!.full_name,
      });

      if (!result.ok) {
        res.status(400).json(result);
        return;
      }
      res.status(201).json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'AGREEMENT_CREATE_FAILED', message: err?.message });
    }
  });

  app.post('/api/admin/agreements/:id/sign', requireAdmin, async (req: AuthedRequest, res) => {
    try {
      const { signerRole, signerName, signatureData } = req.body || {};
      if (signerRole !== 'admin' && signerRole !== 'company') {
        res.status(400).json({ error: 'INVALID_ROLE', message: 'signerRole must be admin or company.' });
        return;
      }
      const result = await signCompanyAgreement({
        agreementId: req.params.id,
        signerRole,
        signerName: String(signerName || (signerRole === 'admin' ? req.user!.full_name : '')),
        signatureData: String(signatureData || ''),
        adminId: req.user!.id,
      });
      if (!result.ok) {
        res.status(400).json(result);
        return;
      }
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'AGREEMENT_SIGN_FAILED', message: err?.message });
    }
  });

  app.patch('/api/admin/agreements/:id/status', requireAdmin, (req: AuthedRequest, res) => {
    try {
      const { status, reason } = req.body || {};
      const allowed = ['Draft', 'Pending Company Signature', 'Pending Admin Signature', 'Active', 'Expired', 'Terminated'];
      if (!allowed.includes(status)) {
        res.status(400).json({ error: 'INVALID_STATUS', message: 'Invalid agreement status.' });
        return;
      }
      const result = updateAgreementStatus({
        agreementId: req.params.id,
        status,
        reason: String(reason || ''),
        adminId: req.user!.id,
        adminName: req.user!.full_name,
      });
      if (!result.ok) {
        res.status(404).json(result);
        return;
      }
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'AGREEMENT_STATUS_FAILED', message: err?.message });
    }
  });

  // H.3 Admin AI Business Assistant (Strictly grounded in SQL DB)
  app.post('/api/admin/business-assistant', requireAdmin, async (req, res) => {
    try {
      const { question, history, lang } = req.body || {};
      const result = await askAdminBusinessAssistant({
        question: String(question || ''),
        history: Array.isArray(history) ? history : [],
        lang: lang || 'en',
      });
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'ASSISTANT_FAILED', message: err?.message || 'Unable to query business data.' });
    }
  });

  // H.4 Product Expiry & Stock Intelligence + n8n Automation
  app.get('/api/admin/inventory-intelligence', requireAdmin, (req, res) => {
    try {
      const lang = String(req.query.lang || 'en');
      res.json(getProductExpiryStockIntelligence(lang));
    } catch (err: any) {
      res.status(500).json({ error: 'INVENTORY_LOAD_FAILED', message: err?.message });
    }
  });

  app.patch('/api/admin/inventory/:productId', requireAdmin, (req: AuthedRequest, res) => {
    try {
      const {
        stockQuantity,
        reorderThreshold,
        batchNumber,
        expiryDate,
        availabilityStatus,
        listingStatus,
        adminFlagReason,
      } = req.body || {};

      const result = updateProductStockControl({
        productId: req.params.productId,
        stockQuantity: stockQuantity !== undefined ? Number(stockQuantity) : undefined,
        reorderThreshold: reorderThreshold !== undefined ? Number(reorderThreshold) : undefined,
        batchNumber: batchNumber !== undefined ? String(batchNumber) : undefined,
        expiryDate: expiryDate !== undefined ? (expiryDate ? String(expiryDate) : null) : undefined,
        availabilityStatus,
        listingStatus,
        adminFlagReason: adminFlagReason !== undefined ? String(adminFlagReason) : undefined,
        adminId: req.user!.id,
      });

      if (!result.ok) {
        res.status(404).json(result);
        return;
      }
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'INVENTORY_UPDATE_FAILED', message: err?.message });
    }
  });

  app.post('/api/admin/inventory/:productId/notify-company', requireAdmin, async (req: AuthedRequest, res) => {
    try {
      const { note } = req.body || {};
      const result = await notifyCompanyStockAlert({
        productId: req.params.productId,
        customNote: note ? String(note) : undefined,
        adminId: req.user!.id,
      });
      if (!result.ok) {
        res.status(404).json(result);
        return;
      }
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'NOTIFY_COMPANY_FAILED', message: err?.message });
    }
  });

  app.post('/api/admin/n8n/trigger', requireAdmin, async (req: AuthedRequest, res) => {
    try {
      const { eventType = 'admin.scheduled_digest', targetCompanyId = null, payload = {} } = req.body || {};
      const result = await dispatchN8nNotification({
        eventType: String(eventType),
        targetCompanyId: targetCompanyId ? String(targetCompanyId) : null,
        payload: typeof payload === 'object' && payload ? payload : {},
        adminId: req.user!.id,
      });
      res.json({ ok: true, event: result });
    } catch (err: any) {
      res.status(500).json({ error: 'N8N_TRIGGER_FAILED', message: err?.message });
    }
  });

  // H.5 AI Revenue Forecasting
  app.get('/api/admin/revenue-forecast', requireAdmin, async (_req, res) => {
    try {
      const data = await getRevenueForecastIntelligence();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: 'REVENUE_FORECAST_FAILED', message: err?.message });
    }
  });

  // H.6 Company Ratings & Farmer Reviews (Analytics + Moderation)
  app.get('/api/admin/company-reviews', requireAdmin, (req, res) => {
    try {
      const data = getAdminCompanyReviewsAnalytics({
        companyId: String(req.query.companyId || ''),
        productId: String(req.query.productId || ''),
        rating: String(req.query.rating || ''),
        dateFrom: String(req.query.dateFrom || ''),
        dateTo: String(req.query.dateTo || ''),
        moderationStatus: String(req.query.moderationStatus || ''),
        verifiedOnly: String(req.query.verifiedOnly || 'all'),
        complaintsOnly: String(req.query.complaintsOnly || ''),
        lang: String(req.query.lang || 'en'),
      });
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: 'COMPANY_REVIEWS_LOAD_FAILED', message: err?.message });
    }
  });

  app.patch('/api/admin/company-reviews/:id/moderate', requireAdmin, (req: AuthedRequest, res) => {
    try {
      const result = moderateAdminReview({
        reviewId: req.params.id,
        moderationStatus: String(req.body?.moderationStatus || ''),
        isFlagged: req.body?.isFlagged !== undefined ? Boolean(req.body.isFlagged) : undefined,
        flagReason: req.body?.flagReason !== undefined ? String(req.body.flagReason) : undefined,
        adminInvestigationNotes:
          req.body?.adminInvestigationNotes !== undefined ? String(req.body.adminInvestigationNotes) : undefined,
        adminId: req.user!.id,
        adminName: req.user!.full_name,
      });
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'REVIEW_MODERATION_FAILED', message: err?.message });
    }
  });

  // Pesticide Problem-Based Ratings & Reviews
  app.get('/api/farmer/pesticide-reviewable-orders', requireAuth, (req: AuthedRequest, res) => {
    try {
      const lang = req.query.lang || req.user!.preferred_language || 'en';
      const data = getFarmerPesticideReviewableOrders(req.user!.id, lang);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: 'PESTICIDE_REVIEWS_FETCH_FAILED', message: err?.message });
    }
  });

  app.post('/api/farmer/pesticide-reviews', requireAuth, (req: AuthedRequest, res) => {
    try {
      const result = submitPesticideProblemReview({
        farmerId: req.user!.id,
        orderId: req.body?.orderId,
        cropName: req.body?.cropName,
        problemType: req.body?.problemType,
        diseasePestName: req.body?.diseasePestName,
        symptomsObserved: req.body?.symptomsObserved,
        usedForProblem: req.body?.usedForProblem,
        usageDuration: req.body?.usageDuration,
        followedInstructions: req.body?.followedInstructions,
        changesObserved: req.body?.changesObserved,
        qualityRating: req.body?.qualityRating,
        effectivenessRating: req.body?.effectivenessRating,
        packagingRating: req.body?.packagingRating,
        satisfactionRating: req.body?.satisfactionRating,
        helpfulness: req.body?.helpfulness,
        recommendProblem: req.body?.recommendProblem,
        feedbackText: req.body?.feedbackText,
        photoUrl: req.body?.photoUrl,
      });
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'PESTICIDE_REVIEW_SUBMIT_FAILED', message: err?.message });
    }
  });

  app.get('/api/admin/pesticide-reviews', requireAdmin, (req, res) => {
    try {
      const data = getAdminPesticideReviewsAnalytics({
        pesticideId: String(req.query.pesticideId || 'All'),
        companyId: String(req.query.companyId || 'All'),
        cropName: String(req.query.cropName || 'All'),
        diseasePest: String(req.query.diseasePest || ''),
        minRating: String(req.query.minRating || '0'),
        helpfulness: String(req.query.helpfulness || 'All'),
        lang: String(req.query.lang || 'en'),
      });
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: 'ADMIN_PESTICIDE_REVIEWS_LOAD_FAILED', message: err?.message });
    }
  });

  // ==================================================
  // BOREWELL TERRAIN ANALYSIS & PRODUCT RECOMMENDATIONS
  // ==================================================

  function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function pointInPolygon(lat: number, lng: number, polygon: Array<{ lat: number; lng: number }>): boolean {
    if (polygon.length < 3) return true;
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].lat;
      const yi = polygon[i].lng;
      const xj = polygon[j].lat;
      const yj = polygon[j].lng;
      const intersect = yi > lng !== yj > lng && lat < ((xj - xi) * (lng - yi)) / (yj - yi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function getRegionalHydrogeology(lat: number, lng: number) {
    if (lat >= 11.5 && lat <= 18.6 && lng >= 74.0 && lng <= 78.6) {
      if (lng < 75.5 && lat <= 15.8) {
        return {
          region: 'Western Ghats / Malnad & Coastal Karnataka',
          rockType: 'Coastal Laterite & Fractured Peninsular Gneiss',
          aquiferZone: 'Shallow lateritic phreatic aquifer (5–20 m) & deep fractured basement',
          notes: 'High seasonal rainfall runoff; valley-floor fracture zones and contour bunding improve recharge.',
        };
      }
      if (lat >= 15.8) {
        return {
          region: 'North Karnataka Deccan Plateau',
          rockType: 'Deccan Trap Basalt & Bhima/Kaladgi Sedimentary Formations',
          aquiferZone: 'Multi-layered vesicular basalt & inter-trappean weathered horizons',
          notes: 'Groundwater yields vary sharply across basaltic flows; resistivity (VES) sounding is critical to locate water-bearing inter-trappean joints.',
        };
      }
      return {
        region: 'Southern & Central Karnataka Hard-Rock Shield',
        rockType: 'Peninsular Gneiss, Closepet Granite & Dharwar Schist Belts',
        aquiferZone: 'Weathered saprolite zone (10–30 m) & deeper fractured crystalline rock (40–120 m)',
        notes: 'Hard-rock aquifers are anisotropic; sustainable borewells depend on intersecting weathered fracture lineaments rather than uniform water tables.',
      };
    }
    return {
      region: 'Regional Indian Hydrogeological Province',
      rockType: 'Alluvial / Hard-Rock Crystalline / Basaltic Aquifer (Site-Dependent)',
      aquiferZone: 'Verify local Central Ground Water Board (CGWB) district aquifer depth profile',
      notes: 'Regional lithology must be confirmed at plot scale using Vertical Electrical Sounding (VES) before drilling.',
    };
  }

  app.post('/api/borewell/analyze', async (req, res) => {
    try {
      const {
        locationQuery,
        lat: rawLat,
        lng: rawLng,
        boundaryPolygon,
        lang: rawLang,
      } = req.body || {};

      const lang = normalizeLanguage(rawLang, 'kn');
      const mapsApiKey = (process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
      const analyzedAt = new Date().toISOString();
      const dataSources: Array<{ name: string; status: 'Available' | 'Unavailable'; lastUpdated: string; note?: string }> = [];

      const hasExplicitCoords =
        rawLat !== undefined &&
        rawLat !== null &&
        rawLng !== undefined &&
        rawLng !== null &&
        Number.isFinite(Number(rawLat)) &&
        Number.isFinite(Number(rawLng));

      let centerLat = hasExplicitCoords ? Number(rawLat) : Number.NaN;
      let centerLng = hasExplicitCoords ? Number(rawLng) : Number.NaN;
      let resolvedName = String(locationQuery || '').trim();

      const polygon: Array<{ lat: number; lng: number }> = Array.isArray(boundaryPolygon)
        ? boundaryPolygon
            .map((p: any) => ({ lat: Number(p?.lat), lng: Number(p?.lng) }))
            .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
        : [];

      if (polygon.length >= 3 && (!Number.isFinite(centerLat) || !Number.isFinite(centerLng))) {
        centerLat = polygon.reduce((s, p) => s + p.lat, 0) / polygon.length;
        centerLng = polygon.reduce((s, p) => s + p.lng, 0) / polygon.length;
        dataSources.push({
          name: 'User Farmland Boundary Polygon',
          status: 'Available',
          lastUpdated: analyzedAt,
          note: `${polygon.length} boundary vertices`,
        });
      } else if (hasExplicitCoords) {
        dataSources.push({
          name: 'User-Selected Map Coordinates',
          status: 'Available',
          lastUpdated: analyzedAt,
        });
      }

      // 1. Geocode locationQuery on server if coordinates are not explicitly set
      let mapsQuotaExceeded = false;
      if (resolvedName && (!Number.isFinite(centerLat) || !Number.isFinite(centerLng))) {
        let googleGeocodeUsed = false;
        if (mapsApiKey && !mapsApiKey.startsWith('DEMO')) {
          try {
            const gRes = await fetch(
              `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(resolvedName + ', India')}&key=${encodeURIComponent(mapsApiKey)}`
            );
            const gJson = (await gRes.json()) as any;
            if (
              gRes.status === 429 ||
              gJson?.status === 'OVER_QUERY_LIMIT' ||
              gJson?.error?.status === 'RESOURCE_EXHAUSTED'
            ) {
              mapsQuotaExceeded = true;
            }
            const firstResult = gJson?.results?.[0];
            const isCountryOnlyMatch =
              Array.isArray(firstResult?.types) &&
              firstResult.types.includes('country') &&
              firstResult.types.every((t: string) => t === 'country' || t === 'political');
            if (gJson?.status === 'OK' && firstResult?.geometry?.location && !isCountryOnlyMatch) {
              centerLat = firstResult.geometry.location.lat;
              centerLng = firstResult.geometry.location.lng;
              resolvedName = firstResult.formatted_address || resolvedName;
              googleGeocodeUsed = true;
              dataSources.push({
                name: 'Google Maps Geocoding API',
                status: 'Available',
                lastUpdated: analyzedAt,
              });
            }
          } catch {
            // Fall through to Open-Meteo geocoding
          }
        }
        if (!Number.isFinite(centerLat) || !Number.isFinite(centerLng)) {
          try {
            const omRes = await fetch(
              `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(resolvedName)}&count=3&language=en&format=json`
            );
            const omJson = (await omRes.json()) as any;
            const hit = omJson?.results?.find((r: any) => r.country_code === 'IN') || omJson?.results?.[0];
            if (hit) {
              centerLat = Number(hit.latitude);
              centerLng = Number(hit.longitude);
              resolvedName = [hit.name, hit.admin2, hit.admin1].filter(Boolean).join(', ');
              dataSources.push({
                name: 'Open-Meteo Geocoding API',
                status: 'Available',
                lastUpdated: analyzedAt,
              });
            }
          } catch {
            // Checked below
          }
        }
        if (!googleGeocodeUsed && (!Number.isFinite(centerLat) || !Number.isFinite(centerLng))) {
          res.status(404).json({
            error: 'LOCATION_NOT_FOUND',
            message: `Could not locate "${resolvedName}". Please enter a nearby village/district in India or click directly on the map.`,
            mapsQuotaExceeded,
          });
          return;
        }
      }

      if (!Number.isFinite(centerLat) || !Number.isFinite(centerLng)) {
        centerLat = 13.3379; // Default Tumakuru center when no query/coords supplied
        centerLng = 77.101;
        resolvedName = resolvedName || 'Tumakuru, Karnataka';
      }
      if (!resolvedName) {
        resolvedName = `${centerLat.toFixed(4)}, ${centerLng.toFixed(4)}`;
      }

      // 2. Build 3x3 or boundary-constrained grid around farm center (~250m spacing)
      let gridPoints: Array<{ lat: number; lng: number }> = [];
      if (polygon.length >= 3) {
        const minLat = Math.min(...polygon.map((p) => p.lat));
        const maxLat = Math.max(...polygon.map((p) => p.lat));
        const minLng = Math.min(...polygon.map((p) => p.lng));
        const maxLng = Math.max(...polygon.map((p) => p.lng));
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            const ptLat = minLat + ((maxLat - minLat) * (i + 0.5)) / 4;
            const ptLng = minLng + ((maxLng - minLng) * (j + 0.5)) / 4;
            if (pointInPolygon(ptLat, ptLng, polygon)) {
              gridPoints.push({ lat: ptLat, lng: ptLng });
            }
          }
        }
      }
      if (gridPoints.length < 5) {
        const delta = 0.0022; // ~240m
        gridPoints = [];
        for (let r = -1; r <= 1; r++) {
          for (let c = -1; c <= 1; c++) {
            gridPoints.push({ lat: centerLat + r * delta, lng: centerLng + c * delta });
          }
        }
      }

      // 3. Real Elevation lookup (Google Elevation API first, Open-Meteo Elevation fallback — NEVER synthesize fake elevation)
      let elevations: number[] = [];
      let elevSource = 'Elevation service unavailable';
      let googleElevAvailable = false;
      let openMeteoElevAvailable = false;

      if (mapsApiKey && !mapsApiKey.startsWith('DEMO')) {
        try {
          const locs = gridPoints.map((p) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`).join('|');
          const elRes = await fetch(
            `https://maps.googleapis.com/maps/api/elevation/json?locations=${encodeURIComponent(locs)}&key=${encodeURIComponent(mapsApiKey)}`
          );
          const elJson = (await elRes.json()) as any;
          if (
            elRes.status === 429 ||
            elJson?.status === 'OVER_QUERY_LIMIT' ||
            elJson?.error?.status === 'RESOURCE_EXHAUSTED'
          ) {
            mapsQuotaExceeded = true;
          }
          if (elJson?.status === 'OK' && Array.isArray(elJson.results) && elJson.results.length === gridPoints.length) {
            elevations = elJson.results.map((r: any) => Math.round(Number(r.elevation) * 10) / 10);
            elevSource = 'Google Maps Elevation API';
            googleElevAvailable = true;
          }
        } catch {
          // Fall back to Open-Meteo DEM
        }
        dataSources.push({
          name: 'Google Maps Elevation API',
          status: googleElevAvailable ? 'Available' : 'Unavailable',
          lastUpdated: analyzedAt,
          note: googleElevAvailable
            ? `${gridPoints.length}-point elevation mesh`
            : mapsQuotaExceeded
              ? 'Quota exceeded; falling back to Open-Meteo DEM'
              : 'Request unavailable; checking Open-Meteo DEM',
        });
      }

      if (elevations.length !== gridPoints.length) {
        try {
          const lats = gridPoints.map((p) => p.lat.toFixed(5)).join(',');
          const lngs = gridPoints.map((p) => p.lng.toFixed(5)).join(',');
          const omEl = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lngs}`);
          const omElJson = (await omEl.json()) as any;
          if (Array.isArray(omElJson?.elevation) && omElJson.elevation.length === gridPoints.length) {
            elevations = omElJson.elevation.map((e: number) => Math.round(Number(e) * 10) / 10);
            elevSource = 'Open-Meteo Digital Elevation Model';
            openMeteoElevAvailable = true;
          }
        } catch {
          // Leave elevations empty rather than synthesizing fake terrain points
        }
        dataSources.push({
          name: 'Open-Meteo Digital Elevation Model (Copernicus/SRTM)',
          status: openMeteoElevAvailable ? 'Available' : 'Unavailable',
          lastUpdated: analyzedAt,
          note: openMeteoElevAvailable ? `${gridPoints.length}-point DEM mesh` : 'Elevation service unreachable',
        });
      }

      const hasValidElevation = elevations.length === gridPoints.length && elevations.every((v) => Number.isFinite(v));

      // 4. Nearby Surface Water Bodies & Streams (Overpass OpenStreetMap query within 4.5 km)
      const nearbyWaterFeatures: Array<{ name: string; type: string; lat: number; lng: number; distanceKm: number }> = [];
      let overpassAvailable = false;
      try {
        const overpassQuery = `[out:json][timeout:6];(way["natural"="water"](around:4500,${centerLat},${centerLng});way["waterway"~"river|stream|canal"](around:4500,${centerLat},${centerLng}););out center 10;`;
        const ovRes = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(overpassQuery)}`,
          signal: AbortSignal.timeout(6500),
        });
        if (ovRes.ok) {
          overpassAvailable = true;
          const ovJson = (await ovRes.json()) as any;
          const seen = new Set<string>();
          for (const el of ovJson?.elements || []) {
            const wLat = el?.center?.lat;
            const wLng = el?.center?.lon;
            if (!Number.isFinite(wLat) || !Number.isFinite(wLng)) continue;
            const wType = el.tags?.waterway || el.tags?.natural || 'water';
            const wName = el.tags?.name || el.tags?.['name:en'] || `Local ${wType}`;
            const key = `${wName}-${wLat.toFixed(3)}`;
            if (seen.has(key)) continue;
            seen.add(key);
            nearbyWaterFeatures.push({
              name: wName,
              type: wType,
              lat: Number(wLat),
              lng: Number(wLng),
              distanceKm: Math.round(haversineKm(centerLat, centerLng, wLat, wLng) * 100) / 100,
            });
          }
          nearbyWaterFeatures.sort((a, b) => a.distanceKm - b.distanceKm);
        }
      } catch {
        // Non-fatal if Overpass rate-limits
      }
      dataSources.push({
        name: 'OpenStreetMap Hydrography (Overpass API, 4.5 km radius)',
        status: overpassAvailable ? 'Available' : 'Unavailable',
        lastUpdated: analyzedAt,
        note: overpassAvailable
          ? `${nearbyWaterFeatures.length} water feature(s) mapped`
          : 'Overpass API timed out or rate-limited',
      });

      const minElev = hasValidElevation ? Math.min(...elevations) : 0;
      const maxElev = hasValidElevation ? Math.max(...elevations) : 0;
      const relief = hasValidElevation ? Math.max(0.5, Math.round((maxElev - minElev) * 10) / 10) : 0;
      const estimatedSlopePercent = hasValidElevation ? Math.round(((relief / 350) * 100) * 10) / 10 : 0;

      // 5. Score grid points only when verified elevation data is available (no synthetic/random coordinates)
      let candidateZones: Array<{
        id: string;
        label: string;
        potentialLevel: 'High' | 'Moderate' | 'Low';
        score: number;
        lat: number;
        lng: number;
        elevationMeters: number;
        distanceToWaterKm: number | null;
        rationale: string;
      }> = [];

      if (hasValidElevation) {
        const ranked = gridPoints
          .map((pt, idx) => {
            const elev = elevations[idx];
            const elevNorm = relief > 0 ? (maxElev - elev) / relief : 0.5;
            let minWaterDist: number | null = null;
            for (const w of nearbyWaterFeatures) {
              const d = haversineKm(pt.lat, pt.lng, w.lat, w.lng);
              if (minWaterDist === null || d < minWaterDist) minWaterDist = d;
            }
            const waterScore = minWaterDist !== null ? Math.max(0, 1 - minWaterDist / 5) : 0.25;
            const slopePenalty = estimatedSlopePercent > 12 ? 0.15 : 0;
            const rawScore = Math.round(Math.min(92, Math.max(32, (elevNorm * 0.62 + waterScore * 0.38 - slopePenalty) * 88 + 15)));
            return {
              pt,
              elev,
              minWaterDist: minWaterDist !== null ? Math.round(minWaterDist * 100) / 100 : null,
              score: rawScore,
            };
          })
          .sort((a, b) => b.score - a.score);

        const picks = [ranked[0], ranked[Math.floor(ranked.length / 2)], ranked[ranked.length - 1]].filter(Boolean);
        candidateZones = picks.map((p, idx) => {
          const potentialLevel: 'High' | 'Moderate' | 'Low' =
            idx === 0 && p.score >= 62 ? 'High' : p.score >= 48 ? 'Moderate' : 'Low';
          const distNote =
            p.minWaterDist !== null
              ? `${p.minWaterDist} km to nearest mapped surface drainage`
              : 'Evaluated via local topographic depression index';
          return {
            id: `zone-${idx + 1}`,
            label: idx === 0 ? 'Zone A (Primary Depression)' : idx === 1 ? 'Zone B (Mid-Slope)' : 'Zone C (Higher Ridge)',
            potentialLevel,
            score: p.score,
            lat: p.pt.lat,
            lng: p.pt.lng,
            elevationMeters: p.elev,
            distanceToWaterKm: p.minWaterDist,
            rationale: `Elevation ${p.elev}m (${p.elev <= minElev + relief * 0.35 ? 'natural low-lying recharge zone' : 'elevated terrain'}); ${distNote}.`,
          };
        });
      }

      const dataConfidence: 'High' | 'Moderate' | 'Insufficient' = !hasValidElevation
        ? 'Insufficient'
        : overpassAvailable
          ? 'High'
          : 'Moderate';

      const regionalHydrogeology = getRegionalHydrogeology(centerLat, centerLng);

      const aiSummary = await geminiService.analyzeBorewellPotential(
        {
          locationName: resolvedName,
          lat: centerLat,
          lng: centerLng,
          elevationStats: {
            minMeters: minElev,
            maxMeters: maxElev,
            reliefMeters: relief,
            estimatedSlopePercent,
            source: elevSource,
          },
          nearbyWaterFeatures: nearbyWaterFeatures.slice(0, 5),
          candidateZones,
        },
        lang
      );

      res.json({
        locationName: resolvedName,
        center: { lat: centerLat, lng: centerLng },
        analyzedAt,
        dataConfidence,
        elevationStats: {
          minMeters: minElev,
          maxMeters: maxElev,
          reliefMeters: relief,
          estimatedSlopePercent,
          source: elevSource,
        },
        regionalHydrogeology,
        dataSources,
        nearbyWaterFeatures: nearbyWaterFeatures.slice(0, 6),
        candidateZones,
        hydrogeologySummary: aiSummary.hydrogeologySummary,
        fieldRecommendations: aiSummary.fieldRecommendations,
        disclaimer:
          'This AI & terrain screening tool is inspired by Indian hydrogeological exploration practices (such as Bhuvan/CGWB terrain principles) for educational guidance only. It is NOT officially developed, approved, or operated by ISRO. Always verify with a qualified hydrogeologist and Vertical Electrical Sounding (VES) survey before drilling.',
        mapsQuotaExceeded,
      });
    } catch (err: any) {
      console.error('Borewell analysis error:', err);
      res.status(500).json({ error: 'BOREWELL_ANALYSIS_FAILED', message: err?.message || 'Unable to analyze terrain.' });
    }
  });

  app.post('/api/products/recommend', (req, res) => {
    const { conditionType, crop, query, detectedDisease, pesticideNeeded, pageContext, maxResults, lang: rawLang } = req.body || {};
    const lang = normalizeLanguage(rawLang, 'kn');
    const blockedIds = getDisabledOrUnavailableProductIds();
    const limit = typeof maxResults === 'number' ? maxResults : 3;
    const candidates = matchRecommendedProducts({
      conditionType,
      crop,
      query,
      detectedDisease,
      pesticideNeeded,
      pageContext,
      maxResults: limit + blockedIds.size,
    });
    const items = candidates.filter((item) => !blockedIds.has(item.id)).slice(0, limit);
    res.json({
      products: items.map((item) => ({
        ...item,
        localizedName: getLocalizedProductName(item, lang),
        localizedCategory: CATEGORY_LABELS_7[item.category][lang] || CATEGORY_LABELS_7[item.category].en,
      })),
    });
  });

  app.post('/api/products/search-agronomy', async (req, res) => {
    try {
      const { query, lang: rawLang } = req.body || {};
      const q = String(query || '').trim();
      const lang = normalizeLanguage(rawLang, 'kn');
      if (!q) {
        res.json({ insights: null, products: [] });
        return;
      }
      const blockedIds = getDisabledOrUnavailableProductIds();
      const [insights, rawItems] = await Promise.all([
        geminiService.searchAgronomyInsights(q, lang),
        Promise.resolve(matchRecommendedProducts({ query: q, pageContext: 'search', maxResults: 3 + blockedIds.size })),
      ]);
      const items = rawItems.filter((item) => !blockedIds.has(item.id)).slice(0, 3);
      res.json({
        insights,
        products: items.map((item) => ({
          ...item,
          localizedName: getLocalizedProductName(item, lang),
          localizedCategory: CATEGORY_LABELS_7[item.category][lang] || CATEGORY_LABELS_7[item.category].en,
        })),
      });
    } catch (err: any) {
      res.status(500).json({ error: 'SEARCH_FAILED', message: err?.message || 'Search failed' });
    }
  });

  // Healthcheck endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasGeminiKey: !!process.env.GEMINI_API_KEY,
      dbConnected: true,
      uptime: process.uptime(),
    });
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgriMitra AI Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
