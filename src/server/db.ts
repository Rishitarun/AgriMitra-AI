import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import path from 'node:path';

const DB_PATH = path.resolve(process.cwd(), 'agrimitra.db');
export const db = new DatabaseSync(DB_PATH);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

export function normalizeMobile(mobile: string): string {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function initDatabase() {
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  // 1. profiles (email is optional/nullable while still UNIQUE when present)
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      full_name TEXT NOT NULL,
      mobile_number TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'Karnataka',
      district TEXT NOT NULL,
      village TEXT NOT NULL DEFAULT '',
      preferred_language TEXT NOT NULL DEFAULT 'kn' CHECK (preferred_language IN ('kn', 'en', 'hi', 'te', 'ta', 'ml', 'mr')),
      profile_photo_url TEXT,
      account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 22. pesticide_problem_reviews (Crop problem-based pesticide ratings & reviews)
  db.exec(`
    CREATE TABLE IF NOT EXISTS pesticide_problem_reviews (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      order_id TEXT REFERENCES marketplace_orders(id) ON DELETE SET NULL,
      company_id TEXT NOT NULL REFERENCES partner_companies(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      crop_name TEXT NOT NULL,
      problem_type TEXT NOT NULL,
      disease_pest_name TEXT NOT NULL,
      symptoms_observed TEXT NOT NULL,
      used_for_problem INTEGER NOT NULL DEFAULT 1,
      usage_duration TEXT NOT NULL,
      followed_instructions INTEGER NOT NULL DEFAULT 1,
      changes_observed TEXT NOT NULL,
      quality_rating INTEGER NOT NULL CHECK (quality_rating BETWEEN 1 AND 5),
      effectiveness_rating INTEGER NOT NULL CHECK (effectiveness_rating BETWEEN 1 AND 5),
      packaging_rating INTEGER NOT NULL CHECK (packaging_rating BETWEEN 1 AND 5),
      satisfaction_rating INTEGER NOT NULL CHECK (satisfaction_rating BETWEEN 1 AND 5),
      helpfulness TEXT NOT NULL DEFAULT 'Helpful',
      recommend_problem TEXT NOT NULL DEFAULT 'Yes',
      feedback_text TEXT NOT NULL,
      photo_url TEXT DEFAULT '',
      moderation_status TEXT NOT NULL DEFAULT 'Published',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_pesticide_reviews_farmer_order_product_unique
    ON pesticide_problem_reviews(farmer_id, order_id, product_id)
    WHERE order_id IS NOT NULL;
  `);

  // Non-destructive migration if existing agrimitra.db still has old constraints (7-lang check OR email NOT NULL)
  const profTableMeta = db
    .prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='profiles'")
    .get() as { sql?: string } | undefined;

  const needsLanguageMigration = profTableMeta?.sql && !profTableMeta.sql.includes("'hi'");
  const needsOptionalEmailMigration = profTableMeta?.sql && /email\s+TEXT\s+UNIQUE\s+NOT\s+NULL/i.test(profTableMeta.sql);

  if (needsLanguageMigration || needsOptionalEmailMigration) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec('BEGIN IMMEDIATE;');
      db.exec(`
        CREATE TABLE profiles_new (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE,
          full_name TEXT NOT NULL,
          mobile_number TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          state TEXT NOT NULL DEFAULT 'Karnataka',
          district TEXT NOT NULL,
          village TEXT NOT NULL DEFAULT '',
          preferred_language TEXT NOT NULL DEFAULT 'kn' CHECK (preferred_language IN ('kn', 'en', 'hi', 'te', 'ta', 'ml', 'mr')),
          profile_photo_url TEXT,
          account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended')),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `);
      db.exec(`
        INSERT INTO profiles_new (
          id, email, full_name, mobile_number, password_hash, state, district, village,
          preferred_language, profile_photo_url, account_status, created_at, updated_at
        )
        SELECT
          id, NULLIF(TRIM(email), ''), full_name, mobile_number, password_hash, state, district, village,
          preferred_language, profile_photo_url, account_status, created_at, updated_at
        FROM profiles;
      `);
      db.exec('DROP TABLE profiles;');
      db.exec('ALTER TABLE profiles_new RENAME TO profiles;');
      db.exec('COMMIT;');
    } catch (err) {
      try {
        db.exec('ROLLBACK;');
      } catch {
        // ignore rollback error
      }
      throw err;
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  // Ensure mobile_number unique index exists when no legacy duplicate rows conflict
  try {
    db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_mobile_unique ON profiles(mobile_number);`);
  } catch {
    // Non-fatal if legacy seeded data ever contained conflicting formatted numbers; application checks handle duplicates strictly
  }

  // 2. user_roles
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_roles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('farmer', 'admin')),
      assigned_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 3. farmer_details
  db.exec(`
    CREATE TABLE IF NOT EXISTS farmer_details (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      farm_name TEXT DEFAULT '',
      total_land_area REAL NOT NULL DEFAULT 1.0,
      land_measurement_unit TEXT NOT NULL DEFAULT 'Acres',
      soil_type TEXT NOT NULL DEFAULT 'Red Sandy Loam',
      main_crops TEXT NOT NULL DEFAULT '',
      irrigation_availability TEXT NOT NULL DEFAULT 'Borewell',
      taluk TEXT DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 4. agricultural_problem_reports
  db.exec(`
    CREATE TABLE IF NOT EXISTS agricultural_problem_reports (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      problem_category TEXT NOT NULL,
      crop_name TEXT NOT NULL,
      problem_description TEXT NOT NULL,
      image_ref TEXT,
      location TEXT NOT NULL,
      report_date TEXT NOT NULL,
      urgency_level TEXT NOT NULL DEFAULT 'Medium' CHECK (urgency_level IN ('Low', 'Medium', 'High', 'Critical')),
      status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Under Review', 'In Progress', 'Resolved')),
      priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High', 'Urgent')),
      admin_response TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 5. disease_detection_history
  db.exec(`
    CREATE TABLE IF NOT EXISTS disease_detection_history (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      crop_name TEXT NOT NULL,
      image_ref TEXT,
      detected_disease TEXT NOT NULL,
      confidence_level TEXT DEFAULT '',
      ai_analysis TEXT NOT NULL,
      treatment_recommendation TEXT NOT NULL,
      detection_date TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 6. pest_detection_history
  db.exec(`
    CREATE TABLE IF NOT EXISTS pest_detection_history (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      crop_name TEXT NOT NULL,
      pest_name TEXT NOT NULL,
      image_ref TEXT,
      ai_analysis TEXT NOT NULL,
      detection_date TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 7. soil_analysis_history
  db.exec(`
    CREATE TABLE IF NOT EXISTS soil_analysis_history (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      soil_type TEXT NOT NULL,
      soil_ph REAL NOT NULL,
      nitrogen_level REAL NOT NULL,
      phosphorus_level REAL NOT NULL,
      potassium_level REAL NOT NULL,
      organic_carbon REAL DEFAULT 0.55,
      ec REAL DEFAULT 0.4,
      soil_analysis_result TEXT NOT NULL,
      analysis_date TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 8. crop_recommendation_history
  db.exec(`
    CREATE TABLE IF NOT EXISTS crop_recommendation_history (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      soil_info TEXT NOT NULL,
      location TEXT NOT NULL,
      recommended_crops TEXT NOT NULL,
      recommendation_date TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 9. farmer_questions
  db.exec(`
    CREATE TABLE IF NOT EXISTS farmer_questions (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      question_category TEXT NOT NULL,
      submitted_question TEXT NOT NULL,
      ai_response TEXT DEFAULT '',
      consent_given INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 10. admin_notes
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_notes (
      id TEXT PRIMARY KEY,
      report_id TEXT NOT NULL REFERENCES agricultural_problem_reports(id) ON DELETE CASCADE,
      admin_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      note_text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 11. notifications
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      recipient_user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      sender_admin_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      category TEXT NOT NULL DEFAULT 'general',
      title_en TEXT NOT NULL,
      title_kn TEXT NOT NULL,
      message_en TEXT NOT NULL,
      message_kn TEXT NOT NULL,
      action_feature TEXT,
      related_report_id TEXT REFERENCES agricultural_problem_reports(id) ON DELETE SET NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 12. admin_activity_logs
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_activity_logs (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      action_type TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      details TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 13. password_reset_tokens
  db.exec(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      reset_code TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 14. login_history (tracks Farmer & Admin authentication activity & logout timestamps)
  db.exec(`
    CREATE TABLE IF NOT EXISTS login_history (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      identifier_used TEXT NOT NULL,
      portal TEXT NOT NULL DEFAULT 'farmer',
      login_date TEXT NOT NULL DEFAULT (date('now')),
      login_time TEXT NOT NULL DEFAULT (time('now')),
      status TEXT NOT NULL CHECK (status IN ('successful', 'unsuccessful')),
      failure_reason TEXT DEFAULT '',
      logout_at TEXT,
      session_id TEXT DEFAULT '',
      session_info TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 15. partner_companies (Agri-input & machinery partners for agreements & inventory intelligence)
  db.exec(`
    CREATE TABLE IF NOT EXISTS partner_companies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      brand_key TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      phone TEXT NOT NULL,
      gstin TEXT NOT NULL,
      category_focus TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Under Review', 'Suspended')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 16. company_agreements (Annual partnership agreements + digital signatures)
  db.exec(`
    CREATE TABLE IF NOT EXISTS company_agreements (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL REFERENCES partner_companies(id) ON DELETE CASCADE,
      agreement_year INTEGER NOT NULL,
      agreement_number TEXT NOT NULL UNIQUE,
      annual_fee REAL NOT NULL DEFAULT 0,
      commission_percent REAL NOT NULL DEFAULT 5.0,
      referral_fee_per_order REAL NOT NULL DEFAULT 0,
      terms_summary TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Pending Company Signature', 'Pending Admin Signature', 'Active', 'Expired', 'Terminated')),
      admin_signed_by TEXT,
      admin_signature_data TEXT,
      admin_signed_at TEXT,
      company_rep_name TEXT,
      company_signature_data TEXT,
      company_signed_at TEXT,
      effective_from TEXT NOT NULL,
      effective_to TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 17. company_agreement_history (Immutable agreement lifecycle history)
  db.exec(`
    CREATE TABLE IF NOT EXISTS company_agreement_history (
      id TEXT PRIMARY KEY,
      agreement_id TEXT NOT NULL REFERENCES company_agreements(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      actor TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 18. product_inventory (Linked to AGRI_PRODUCTS_CATALOGUE IDs for stock & expiry intelligence)
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_inventory (
      product_id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL REFERENCES partner_companies(id) ON DELETE CASCADE,
      sku TEXT NOT NULL,
      unit_price REAL NOT NULL DEFAULT 0,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      reorder_threshold INTEGER NOT NULL DEFAULT 25,
      batch_number TEXT NOT NULL DEFAULT '',
      expiry_date TEXT,
      availability_status TEXT NOT NULL DEFAULT 'Available' CHECK (availability_status IN ('Available', 'Low Stock', 'Out of Stock', 'Unavailable')),
      listing_status TEXT NOT NULL DEFAULT 'Active' CHECK (listing_status IN ('Active', 'Flagged', 'Disabled')),
      admin_flag_reason TEXT DEFAULT '',
      last_company_notified_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 19. marketplace_orders (Order, commission, and referral fee ledger for demand & revenue analytics)
  db.exec(`
    CREATE TABLE IF NOT EXISTS marketplace_orders (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      company_id TEXT NOT NULL REFERENCES partner_companies(id) ON DELETE CASCADE,
      district TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price REAL NOT NULL,
      gross_amount REAL NOT NULL,
      commission_percent REAL NOT NULL,
      commission_amount REAL NOT NULL,
      qualifying_referral_fee REAL NOT NULL DEFAULT 0,
      payment_status TEXT NOT NULL DEFAULT 'Completed' CHECK (payment_status IN ('Completed', 'Pending', 'Refunded')),
      order_status TEXT NOT NULL DEFAULT 'Completed' CHECK (order_status IN ('Completed', 'Delivered', 'Processing', 'Cancelled')),
      order_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 20. n8n_webhook_events (Delivery audit trail for automated n8n notifications)
  db.exec(`
    CREATE TABLE IF NOT EXISTS n8n_webhook_events (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      target_company_id TEXT,
      payload_json TEXT NOT NULL,
      webhook_url TEXT DEFAULT '',
      delivery_status TEXT NOT NULL,
      response_status INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 21. company_product_reviews (Genuine farmer-submitted company & product ratings/reviews)
  db.exec(`
    CREATE TABLE IF NOT EXISTS company_product_reviews (
      id TEXT PRIMARY KEY,
      farmer_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      order_id TEXT REFERENCES marketplace_orders(id) ON DELETE SET NULL,
      company_id TEXT NOT NULL REFERENCES partner_companies(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      product_rating INTEGER NOT NULL CHECK (product_rating BETWEEN 1 AND 5),
      company_rating INTEGER NOT NULL CHECK (company_rating BETWEEN 1 AND 5),
      service_rating INTEGER NOT NULL CHECK (service_rating BETWEEN 1 AND 5),
      delivery_rating INTEGER NOT NULL CHECK (delivery_rating BETWEEN 1 AND 5),
      communication_rating INTEGER NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
      quality_rating INTEGER NOT NULL CHECK (quality_rating BETWEEN 1 AND 5),
      packaging_rating INTEGER NOT NULL CHECK (packaging_rating BETWEEN 1 AND 5),
      feedback_title TEXT NOT NULL DEFAULT '',
      feedback_text TEXT NOT NULL,
      issue_category TEXT NOT NULL DEFAULT 'None',
      review_type TEXT NOT NULL DEFAULT 'verified_purchase',
      is_verified_purchase INTEGER NOT NULL DEFAULT 0,
      moderation_status TEXT NOT NULL DEFAULT 'Published' CHECK (moderation_status IN ('Published', 'Under Investigation', 'Flagged', 'Hidden')),
      is_flagged INTEGER NOT NULL DEFAULT 0,
      flag_reason TEXT NOT NULL DEFAULT '',
      report_count INTEGER NOT NULL DEFAULT 0,
      report_reason TEXT NOT NULL DEFAULT '',
      admin_investigation_notes TEXT NOT NULL DEFAULT '',
      moderated_by TEXT,
      moderated_at TEXT,
      edited_at TEXT,
      edit_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const reviewCols = (db.prepare(`PRAGMA table_info(company_product_reviews)`).all() as Array<{ name: string }>).map(
    (c) => c.name
  );
  if (!reviewCols.includes('review_type')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN review_type TEXT NOT NULL DEFAULT 'verified_purchase';`);
    db.exec(`UPDATE company_product_reviews SET review_type = CASE WHEN order_id IS NOT NULL THEN 'verified_purchase' ELSE 'general_feedback' END;`);
  }
  if (!reviewCols.includes('edited_at')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN edited_at TEXT;`);
  }
  if (!reviewCols.includes('edit_count')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN edit_count INTEGER NOT NULL DEFAULT 0;`);
  }
  if (!reviewCols.includes('why_selected')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN why_selected TEXT NOT NULL DEFAULT '';`);
  }
  if (!reviewCols.includes('expectations_met')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN expectations_met TEXT NOT NULL DEFAULT '';`);
  }
  if (!reviewCols.includes('effectiveness_rating')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN effectiveness_rating INTEGER NOT NULL DEFAULT 5;`);
  }
  if (!reviewCols.includes('recommend_product')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN recommend_product INTEGER NOT NULL DEFAULT 1;`);
  }
  if (!reviewCols.includes('photo_url')) {
    db.exec(`ALTER TABLE company_product_reviews ADD COLUMN photo_url TEXT NOT NULL DEFAULT '';`);
  }

  db.exec(`DROP INDEX IF EXISTS idx_reviews_farmer_order_unique;`);
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_farmer_order_type_unique
    ON company_product_reviews(farmer_id, order_id, review_type)
    WHERE order_id IS NOT NULL;
  `);

  seedInitialData();
  seedAdminEnterpriseData();

  // Align completed orders to explicit 'Delivered' status for delivery-verified farmer reviews
  db.exec(`UPDATE marketplace_orders SET order_status = 'Delivered' WHERE order_status = 'Completed';`);
  const hasOrd25 = db.prepare(`SELECT id FROM marketplace_orders WHERE id = 'ord_025'`).get();
  if (!hasOrd25 && db.prepare(`SELECT id FROM profiles WHERE id = 'usr_farmer_001'`).get() && db.prepare(`SELECT id FROM partner_companies WHERE id = 'comp_bighaat'`).get()) {
    db.prepare(`
      INSERT INTO marketplace_orders (
        id, farmer_id, product_id, company_id, district, quantity, unit_price,
        gross_amount, commission_percent, commission_amount, qualifying_referral_fee,
        payment_status, order_status, order_date
      ) VALUES ('ord_025', 'usr_farmer_001', 'prod-fungicide-azoxy', 'comp_bighaat', 'Mandya', 4, 590, 2360, 7.5, 177, 45, 'Pending', 'Processing', ?)
    `).run(monthDateIso(0, 14));
  }
  const hasOrd26 = db.prepare(`SELECT id FROM marketplace_orders WHERE id = 'ord_026'`).get();
  if (!hasOrd26 && db.prepare(`SELECT id FROM profiles WHERE id = 'usr_farmer_002'`).get() && db.prepare(`SELECT id FROM partner_companies WHERE id = 'comp_iffco'`).get()) {
    db.prepare(`
      INSERT INTO marketplace_orders (
        id, farmer_id, product_id, company_id, district, quantity, unit_price,
        gross_amount, commission_percent, commission_amount, qualifying_referral_fee,
        payment_status, order_status, order_date
      ) VALUES ('ord_026', 'usr_farmer_002', 'prod-npk-19-19-19', 'comp_iffco', 'Kolar', 10, 155, 1550, 5.5, 85, 35, 'Pending', 'Processing', ?)
    `).run(monthDateIso(0, 14));
  }
}

export function recordLoginAttempt(params: {
  userId?: string | null;
  identifierUsed: string;
  portal: 'farmer' | 'admin';
  status: 'successful' | 'unsuccessful';
  failureReason?: string;
  sessionId?: string;
  sessionInfo?: string;
}) {
  try {
    const now = new Date();
    const loginDate = now.toISOString().slice(0, 10);
    const loginTime = now.toISOString().slice(11, 19);
    db.prepare(`
      INSERT INTO login_history (id, user_id, identifier_used, portal, login_date, login_time, status, failure_reason, session_id, session_info)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      generateId('lh'),
      params.userId || null,
      String(params.identifierUsed || '').slice(0, 140),
      params.portal,
      loginDate,
      loginTime,
      params.status,
      String(params.failureReason || '').slice(0, 200),
      String(params.sessionId || ''),
      String(params.sessionInfo || '').slice(0, 220)
    );
  } catch (err) {
    console.error('Failed to record login_history:', err);
  }
}

export function stampSessionLogout(sessionId: string) {
  if (!sessionId) return;
  try {
    db.prepare(`
      UPDATE login_history
      SET logout_at = datetime('now')
      WHERE session_id = ? AND status = 'successful' AND logout_at IS NULL
    `).run(sessionId);
  } catch (err) {
    console.error('Failed to stamp logout_at:', err);
  }
}

function seedInitialData() {
  const existingUsers = db.prepare('SELECT COUNT(*) as cnt FROM profiles').get() as { cnt: number };
  if (existingUsers.cnt > 0) return;

  // 1. Secure server-side Admin Account (never created via public registration)
  const adminId = 'usr_admin_001';
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@agrimitra.in';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'AgriAdmin@2026';

  db.prepare(`
    INSERT INTO profiles (id, email, full_name, mobile_number, password_hash, state, district, village, preferred_language, account_status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now', '-30 days'))
  `).run(adminId, adminEmail.toLowerCase(), 'Dr. Kavitha Rao (State Agri Admin)', '9448001122', hashPassword(adminPassword), 'Karnataka', 'Bengaluru Urban', 'Hebbal UAS Campus', 'en');

  db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'admin')`).run(generateId('role'), adminId);

  // 2. Seed Karnataka Farmers
  const farmers = [
    {
      id: 'usr_farmer_001',
      email: 'basavaraja@agrimitra.in',
      name: 'Basavaraja Gowda',
      mobile: '9845012345',
      district: 'Mandya',
      village: 'Shivapura',
      taluk: 'Maddur',
      lang: 'en',
      farmName: 'Kaveri Green Acres',
      land: 4.5,
      unit: 'Acres',
      soil: 'Red Sandy Loam',
      crops: 'Ragi, Sugarcane, Tomato',
      irrigation: 'Canal & Borewell',
      daysAgo: 24,
    },
    {
      id: 'usr_farmer_002',
      email: 'lakshmi.devi@agrimitra.in',
      name: 'Lakshmi Devi M',
      mobile: '9900112233',
      district: 'Kolar',
      village: 'Vemagal',
      taluk: 'Kolar',
      lang: 'kn',
      farmName: 'Nandi Organic Farm',
      land: 3.0,
      unit: 'Acres',
      soil: 'Red Loam',
      crops: 'Tomato, Chilli, Potato',
      irrigation: 'Drip Borewell',
      daysAgo: 18,
    },
    {
      id: 'usr_farmer_003',
      email: 'shivanand.patil@agrimitra.in',
      name: 'Shivanand Patil',
      mobile: '9741234567',
      district: 'Belagavi',
      village: 'Gokak',
      taluk: 'Gokak',
      lang: 'en',
      farmName: 'Ghataprabha Agro',
      land: 6.5,
      unit: 'Acres',
      soil: 'Black Cotton Soil',
      crops: 'Sugarcane, Maize, Groundnut',
      irrigation: 'Canal Irrigation',
      daysAgo: 14,
    },
    {
      id: 'usr_farmer_004',
      email: 'manjunath.h@agrimitra.in',
      name: 'Manjunath Hegde',
      mobile: '9449876543',
      district: 'Shivamogga',
      village: 'Thirthahalli',
      taluk: 'Thirthahalli',
      lang: 'kn',
      farmName: 'Malnad Spice & Paddy',
      land: 5.0,
      unit: 'Acres',
      soil: 'Laterite Soil',
      crops: 'Arecanut, Paddy, Pepper',
      irrigation: 'Rainfed & Sprinkler',
      daysAgo: 10,
    },
    {
      id: 'usr_farmer_005',
      email: 'ramesh.reddy@agrimitra.in',
      name: 'Ramesh Reddy',
      mobile: '9880445566',
      district: 'Raichur',
      village: 'Sindhanur',
      taluk: 'Sindhanur',
      lang: 'en',
      farmName: 'Tungabhadra Paddy Fields',
      land: 8.0,
      unit: 'Acres',
      soil: 'Deep Black Soil',
      crops: 'Paddy, Cotton, Tur Dal',
      irrigation: 'Canal Irrigation',
      daysAgo: 6,
    }
  ];

  const farmerPwHash = hashPassword('Farmer@2026');

  for (const f of farmers) {
    db.prepare(`
      INSERT INTO profiles (id, email, full_name, mobile_number, password_hash, state, district, village, preferred_language, account_status, created_at)
      VALUES (?, ?, ?, ?, ?, 'Karnataka', ?, ?, ?, 'active', datetime('now', ?))
    `).run(f.id, f.email, f.name, f.mobile, farmerPwHash, f.district, f.village, f.lang, `-${f.daysAgo} days`);

    db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'farmer')`).run(generateId('role'), f.id);

    db.prepare(`
      INSERT INTO farmer_details (id, user_id, farm_name, total_land_area, land_measurement_unit, soil_type, main_crops, irrigation_availability, taluk)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(generateId('fd'), f.id, f.farmName, f.land, f.unit, f.soil, f.crops, f.irrigation, f.taluk);
  }

  // 3. Seed Agricultural Problem Reports
  const reports = [
    {
      id: 'rep_001',
      farmerId: 'usr_farmer_002',
      category: 'Plant Disease',
      crop: 'Tomato',
      desc: 'Severe leaf curling and yellowing observed across 1.5 acres in Vemagal after humid evenings. Lower leaves also showing brown concentric spots.',
      location: 'Vemagal, Kolar, Karnataka',
      date: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10),
      urgency: 'High',
      status: 'Under Review',
      priority: 'High',
      response: 'Field officer assigned. Install 15 yellow sticky traps/acre immediately and avoid overhead watering.',
      daysAgo: 3,
    },
    {
      id: 'rep_002',
      farmerId: 'usr_farmer_001',
      category: 'Pest Attack',
      crop: 'Maize',
      desc: 'Fall armyworm larvae damaging central whorls in 22-day-old maize crop near Shivapura canal.',
      location: 'Shivapura, Mandya, Karnataka',
      date: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10),
      urgency: 'Critical',
      status: 'Submitted',
      priority: 'Urgent',
      response: null,
      daysAgo: 2,
    },
    {
      id: 'rep_003',
      farmerId: 'usr_farmer_003',
      category: 'Water Shortage',
      crop: 'Sugarcane',
      desc: 'Canal release delayed by 12 days; borewell yield dropped during afternoon hours. Need drought stress management guidance.',
      location: 'Gokak, Belagavi, Karnataka',
      date: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
      urgency: 'High',
      status: 'In Progress',
      priority: 'High',
      response: 'Recommended trash mulching in alternate furrows and 2% MOP foliar spray to reduce transpiration stress.',
      daysAgo: 5,
    },
    {
      id: 'rep_004',
      farmerId: 'usr_farmer_004',
      category: 'Plant Disease',
      crop: 'Arecanut',
      desc: 'Koleroga (fruit rot) nut dropping noticed after continuous Malnad showers.',
      location: 'Thirthahalli, Shivamogga, Karnataka',
      date: new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),
      urgency: 'High',
      status: 'Resolved',
      priority: 'High',
      response: 'Applied 1% Bordeaux mixture spray with adhesive sticker. Nut drop stabilized.',
      daysAgo: 7,
    },
    {
      id: 'rep_005',
      farmerId: 'usr_farmer_005',
      category: 'Soil Problems',
      crop: 'Paddy',
      desc: 'White salt crust developing in tail-end paddy plot with stunted seedling growth.',
      location: 'Sindhanur, Raichur, Karnataka',
      date: new Date(Date.now() - 1 * 86400000).toISOString().slice(0, 10),
      urgency: 'Medium',
      status: 'Submitted',
      priority: 'Normal',
      response: null,
      daysAgo: 1,
    },
    {
      id: 'rep_006',
      farmerId: 'usr_farmer_002',
      category: 'Plant Disease',
      crop: 'Tomato',
      desc: 'Early blight spots spreading rapidly to middle canopy after morning dew.',
      location: 'Vemagal, Kolar, Karnataka',
      date: new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10),
      urgency: 'Medium',
      status: 'Under Review',
      priority: 'Normal',
      response: null,
      daysAgo: 4,
    }
  ];

  for (const r of reports) {
    db.prepare(`
      INSERT INTO agricultural_problem_reports (id, farmer_id, problem_category, crop_name, problem_description, location, report_date, urgency_level, status, priority, admin_response, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))
    `).run(r.id, r.farmerId, r.category, r.crop, r.desc, r.location, r.date, r.urgency, r.status, r.priority, r.response, `-${r.daysAgo} days`, `-${r.daysAgo} days`);
  }

  // 4. Seed Admin Note
  db.prepare(`
    INSERT INTO admin_notes (id, report_id, admin_id, note_text, created_at)
    VALUES (?, 'rep_001', ?, 'Coordinated with Kolar KVK plant pathologist regarding Tomato Leaf Curl and Early Blight cluster in Vemagal.', datetime('now', '-2 days'))
  `).run(generateId('note'), adminId);

  // 5. Seed Disease, Pest, Soil, Crop & Question History
  db.prepare(`
    INSERT INTO disease_detection_history (id, farmer_id, crop_name, detected_disease, confidence_level, ai_analysis, treatment_recommendation, detection_date)
    VALUES
      ('dis_001', 'usr_farmer_001', 'Tomato', 'Early Blight (Alternaria solani)', '92%', 'Concentric brown target spots with yellow halo on lower leaves.', 'Prune lower leaves; spray Mancozeb 75% WP @ 2g/L or Neem oil 3ml/L.', datetime('now', '-3 days')),
      ('dis_002', 'usr_farmer_002', 'Tomato', 'Tomato Leaf Curl Virus (TLCV)', '89%', 'Upward leaf curling and stunting transmitted by whiteflies.', 'Install 15 yellow sticky traps/acre and neem oil spray.', datetime('now', '-2 days')),
      ('dis_003', 'usr_farmer_004', 'Arecanut', 'Koleroga (Phytophthora meadii)', '94%', 'Dark water-soaked lesions and nut shedding during monsoon.', 'Prophylactic 1% Bordeaux mixture spray on bunches.', datetime('now', '-6 days')),
      ('dis_004', 'usr_farmer_005', 'Paddy', 'Rice Blast (Magnaporthe oryzae)', '88%', 'Spindle-shaped lesions with grey centers on leaves.', 'Spray Tricyclazole 75% WP @ 0.6g/L; avoid excess nitrogen.', datetime('now', '-1 days'))
  `).run();

  db.prepare(`
    INSERT INTO pest_detection_history (id, farmer_id, crop_name, pest_name, ai_analysis, detection_date)
    VALUES
      ('pest_001', 'usr_farmer_001', 'Maize', 'Fall Armyworm (Spodoptera frugiperda)', 'Whorl feeding damage and sawdust frass detected. Recommended Bt spray & Emamectin Benzoate 5% SG @ 0.4g/L.', datetime('now', '-2 days')),
      ('pest_002', 'usr_farmer_005', 'Paddy', 'Yellow Stem Borer (Scirpophaga incertulas)', 'Dead heart symptoms in vegetative tillers. Recommended pheromone traps & Trichogramma release.', datetime('now', '-4 days'))
  `).run();

  db.prepare(`
    INSERT INTO soil_analysis_history (id, farmer_id, soil_type, soil_ph, nitrogen_level, phosphorus_level, potassium_level, organic_carbon, ec, soil_analysis_result, analysis_date)
    VALUES
      ('soil_001', 'usr_farmer_001', 'Red Sandy Loam', 6.5, 260, 18, 240, 0.55, 0.4, 'Grade A Fertility (Score 84/100) - Ideal Neutral pH', datetime('now', '-5 days')),
      ('soil_002', 'usr_farmer_005', 'Deep Black Soil', 8.3, 195, 14, 290, 0.42, 1.4, 'Grade B Fertility - Mildly Alkaline; apply Gypsum @ 300 kg/acre & FYM', datetime('now', '-1 days'))
  `).run();

  db.prepare(`
    INSERT INTO crop_recommendation_history (id, farmer_id, soil_info, location, recommended_crops, recommendation_date)
    VALUES
      ('crop_001', 'usr_farmer_001', 'Red Sandy Loam, pH 6.5', 'Mandya', 'Finger Millet (ML-365), Hybrid Maize, Groundnut', datetime('now', '-7 days'))
  `).run();

  db.prepare(`
    INSERT INTO farmer_questions (id, farmer_id, question_category, submitted_question, ai_response, consent_given, created_at)
    VALUES
      ('q_001', 'usr_farmer_001', 'Pest Control', 'How to manage Stem Borer in Paddy organically?', 'Clip 2 cm seedling tips, deploy 5 pheromone traps/acre, and release Trichogramma japonicum.', 1, datetime('now', '-2 days')),
      ('q_002', 'usr_farmer_002', 'Fertilizer', 'What is the fertilizer schedule for Ragi ML-365?', 'Basal: 35 kg DAP + 15 kg MOP/acre; Top dress: 25 kg Urea at 20-25 DAS.', 1, datetime('now', '-1 days'))
  `).run();

  // 6. Seed Notifications
  db.prepare(`
    INSERT INTO notifications (id, recipient_user_id, sender_admin_id, category, title_en, title_kn, message_en, message_kn, action_feature, is_read, created_at)
    VALUES
      ('notif_001', NULL, ?, 'weather', 'Pre-Monsoon Showers Advisory', 'ಮುಂಗಾರು ಪೂರ್ವ ಮಳೆ ಎಚ್ಚರಿಕೆ', 'Light to moderate showers forecasted across Southern Karnataka districts. Clear field drainage channels.', 'ದಕ್ಷಿಣ ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಸಾಧಾರಣ ಮಳೆ ಸಂಭವ. ಹೊಲದ ಬಸಿಗಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.', 'weather-forecast', 0, datetime('now', '-1 days')),
      ('notif_002', 'usr_farmer_002', ?, 'scheme', 'Report Update: Tomato Disease Inspection', 'ವರದಿ ನವೀಕರಣ: ಟೊಮೆಟೊ ರೋಗ ತಪಾಸಣೆ', 'Admin reviewed your Tomato Leaf Curl report and assigned Kolar KVK advisory.', 'ನಿಮ್ಮ ಟೊಮೆಟೊ ಎಲೆ ಮುರುಟು ವರದಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ ಮತ್ತು ತಜ್ಞರ ಸಲಹೆ ನೀಡಲಾಗಿದೆ.', 'report-problem', 0, datetime('now', '-12 hours'))
  `).run(adminId, adminId);

  db.prepare(`
    INSERT INTO admin_activity_logs (id, admin_id, action_type, target_type, target_id, details, created_at)
    VALUES
      ('log_001', ?, 'UPDATE_STATUS', 'agricultural_problem_reports', 'rep_001', 'Updated status to Under Review and sent Whitefly trap advisory', datetime('now', '-2 days')),
      ('log_002', ?, 'BROADCAST_ALERT', 'notifications', 'notif_001', 'Sent Karnataka weather drainage advisory to all farmers', datetime('now', '-1 days'))
  `).run(adminId, adminId);
}

function addDaysIso(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

function monthDateIso(monthsAgo: number, day = 12): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.min(day, 28));
  return d.toISOString().slice(0, 10);
}

function seedAdminEnterpriseData() {
  const existingCompanies = db.prepare('SELECT COUNT(*) as cnt FROM partner_companies').get() as { cnt: number };
  if (existingCompanies.cnt > 0) return;

  const companies = [
    {
      id: 'comp_iffco',
      name: 'IFFCO Bazar Agri-Inputs Ltd.',
      brandKey: 'IFFCO Bazar',
      contactName: 'Raghavendra Kulkarni',
      contactEmail: 'partnerships@iffcobazar.example.in',
      phone: '9845112201',
      gstin: '29AAACI1234F1Z5',
      focus: 'Fertilizers & Nano Nutrients',
    },
    {
      id: 'comp_bighaat',
      name: 'BigHaat Agro Marketplace Pvt. Ltd.',
      brandKey: 'BigHaat',
      contactName: 'Ananya Deshpande',
      contactEmail: 'supply@bighaat-partner.example.in',
      phone: '9900223302',
      gstin: '29AABCB4521K1Z8',
      focus: 'Crop Protection, Seeds & Diagnostics',
    },
    {
      id: 'comp_neemguard',
      name: 'Neem Guard Bio-Care India',
      brandKey: 'Neem Guard / Agro Bio-Care',
      contactName: 'Suresh Gowda',
      contactEmail: 'compliance@neemguard.example.in',
      phone: '9448334403',
      gstin: '29AAACN7781M1Z2',
      focus: 'Bio-Insecticides & Organic Inputs',
    },
    {
      id: 'comp_kisankraft',
      name: 'KisanKraft Limited (Bengaluru)',
      brandKey: 'KisanKraft',
      contactName: 'Prakash Shetty',
      contactEmail: 'dealers@kisankraft-partner.example.in',
      phone: '9741556604',
      gstin: '29AAACK8890N1Z1',
      focus: 'Sprayers, Weeders & Small Machinery',
    },
    {
      id: 'comp_vst',
      name: 'VST Tillers Tractors Ltd.',
      brandKey: 'VST Shakti',
      contactName: 'Nagaraj Bhat',
      contactEmail: 'institutions@vstshakti-partner.example.in',
      phone: '9880667705',
      gstin: '29AAACV2341P1Z7',
      focus: 'Power Tillers & Transplanters',
    },
    {
      id: 'comp_mahindra',
      name: 'Mahindra Agri & Farm Equipment',
      brandKey: 'Mahindra',
      contactName: 'Vikramjit Singh',
      contactEmail: 'karnataka.agri@mahindra-partner.example.in',
      phone: '9845778806',
      gstin: '29AAACM5672Q1Z9',
      focus: 'Tractors & Cultivators',
    },
    {
      id: 'comp_jain_kbl',
      name: 'Jain Irrigation & Kirloskar Pumps Consortium',
      brandKey: 'Irrigation',
      contactName: 'Maheshwarappa H.',
      contactEmail: 'microirrigation@jainkbl-partner.example.in',
      phone: '9945889907',
      gstin: '29AAACJ9912R1Z3',
      focus: 'Drip Systems, Solar & Borewell Pumps',
    },
  ];

  for (const c of companies) {
    db.prepare(`
      INSERT INTO partner_companies (id, name, brand_key, contact_name, contact_email, phone, gstin, category_focus, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')
    `).run(c.id, c.name, c.brandKey, c.contactName, c.contactEmail, c.phone, c.gstin, c.focus);
  }

  const currentYear = new Date().getFullYear();
  const agreements = [
    {
      id: 'agr_iffco_2026',
      companyId: 'comp_iffco',
      year: currentYear,
      num: `AGR-KA-${currentYear}-001`,
      annualFee: 180000,
      commissionPct: 5.5,
      referralFee: 35,
      terms: 'Annual verified nutrient catalogue listing across 31 Karnataka districts with KVK quality assurance & batch expiry SLA.',
      status: 'Active',
      adminBy: 'Dr. Kavitha Rao (State Agri Admin)',
      adminSig: 'Dr. Kavitha Rao [Verified Admin E-Sign]',
      adminAt: monthDateIso(4, 5) + 'T10:15:00Z',
      compRep: 'Raghavendra Kulkarni',
      compSig: 'Raghavendra Kulkarni [Authorized Signatory]',
      compAt: monthDateIso(4, 6) + 'T14:20:00Z',
      from: `${currentYear}-01-01`,
      to: `${currentYear}-12-31`,
    },
    {
      id: 'agr_bighaat_2026',
      companyId: 'comp_bighaat',
      year: currentYear,
      num: `AGR-KA-${currentYear}-002`,
      annualFee: 240000,
      commissionPct: 7.5,
      referralFee: 45,
      terms: 'Priority pesticide, fungicide, certified seeds, and farm diagnostics fulfillment with 48-hour expiry alert compliance.',
      status: 'Active',
      adminBy: 'Dr. Kavitha Rao (State Agri Admin)',
      adminSig: 'Dr. Kavitha Rao [Verified Admin E-Sign]',
      adminAt: monthDateIso(3, 10) + 'T09:30:00Z',
      compRep: 'Ananya Deshpande',
      compSig: 'Ananya Deshpande [VP Supply E-Sign]',
      compAt: monthDateIso(3, 11) + 'T16:45:00Z',
      from: `${currentYear}-01-01`,
      to: `${currentYear}-12-31`,
    },
    {
      id: 'agr_neemguard_2026',
      companyId: 'comp_neemguard',
      year: currentYear,
      num: `AGR-KA-${currentYear}-003`,
      annualFee: 95000,
      commissionPct: 8.0,
      referralFee: 30,
      terms: 'Organic & bio-control formulation distribution with strict batch shelf-life monitoring across South Karnataka.',
      status: 'Pending Company Signature',
      adminBy: 'Dr. Kavitha Rao (State Agri Admin)',
      adminSig: 'Dr. Kavitha Rao [Verified Admin E-Sign]',
      adminAt: monthDateIso(0, 4) + 'T11:10:00Z',
      compRep: null,
      compSig: null,
      compAt: null,
      from: `${currentYear}-04-01`,
      to: `${currentYear + 1}-03-31`,
    },
    {
      id: 'agr_kisankraft_2026',
      companyId: 'comp_kisankraft',
      year: currentYear,
      num: `AGR-KA-${currentYear}-004`,
      annualFee: 165000,
      commissionPct: 4.5,
      referralFee: 120,
      terms: 'SMAM & Krishi Bhagya eligible farm sprayers, power weeders, and sowing tools with qualifying dealer referral settlement.',
      status: 'Active',
      adminBy: 'Dr. Kavitha Rao (State Agri Admin)',
      adminSig: 'Dr. Kavitha Rao [Verified Admin E-Sign]',
      adminAt: monthDateIso(5, 8) + 'T12:00:00Z',
      compRep: 'Prakash Shetty',
      compSig: 'Prakash Shetty [Regional Director]',
      compAt: monthDateIso(5, 9) + 'T15:00:00Z',
      from: `${currentYear}-01-01`,
      to: `${currentYear}-12-31`,
    },
    {
      id: 'agr_jainkbl_2026',
      companyId: 'comp_jain_kbl',
      year: currentYear,
      num: `AGR-KA-${currentYear}-005`,
      annualFee: 210000,
      commissionPct: 4.0,
      referralFee: 250,
      terms: 'PMKSY drip irrigation kits and PM-KUSUM solar pump onboarding with state subsidy advisory integration.',
      status: 'Pending Admin Signature',
      adminBy: null,
      adminSig: null,
      adminAt: null,
      compRep: 'Maheshwarappa H.',
      compSig: 'Maheshwarappa H. [Consortium Head]',
      compAt: monthDateIso(0, 2) + 'T10:30:00Z',
      from: `${currentYear}-04-01`,
      to: `${currentYear + 1}-03-31`,
    },
    {
      id: 'agr_vst_prev',
      companyId: 'comp_vst',
      year: currentYear - 1,
      num: `AGR-KA-${currentYear - 1}-006`,
      annualFee: 150000,
      commissionPct: 4.0,
      referralFee: 200,
      terms: 'Annual power tiller & paddy transplanter marketplace partnership for FY ' + (currentYear - 1) + '.',
      status: 'Expired',
      adminBy: 'Dr. Kavitha Rao (State Agri Admin)',
      adminSig: 'Dr. Kavitha Rao [Verified Admin E-Sign]',
      adminAt: `${currentYear - 1}-01-05T10:00:00Z`,
      compRep: 'Nagaraj Bhat',
      compSig: 'Nagaraj Bhat [VST Authorized Signatory]',
      compAt: `${currentYear - 1}-01-06T14:00:00Z`,
      from: `${currentYear - 1}-01-01`,
      to: `${currentYear - 1}-12-31`,
    },
    {
      id: 'agr_mahindra_2026',
      companyId: 'comp_mahindra',
      year: currentYear,
      num: `AGR-KA-${currentYear}-007`,
      annualFee: 275000,
      commissionPct: 3.5,
      referralFee: 450,
      terms: 'Authorized tractor & heavy implement referral partnership with district demonstration centers.',
      status: 'Draft',
      adminBy: null,
      adminSig: null,
      adminAt: null,
      compRep: null,
      compSig: null,
      compAt: null,
      from: `${currentYear}-05-01`,
      to: `${currentYear + 1}-04-30`,
    },
  ];

  for (const a of agreements) {
    db.prepare(`
      INSERT INTO company_agreements (
        id, company_id, agreement_year, agreement_number, annual_fee, commission_percent,
        referral_fee_per_order, terms_summary, status, admin_signed_by, admin_signature_data,
        admin_signed_at, company_rep_name, company_signature_data, company_signed_at,
        effective_from, effective_to
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      a.id, a.companyId, a.year, a.num, a.annualFee, a.commissionPct,
      a.referralFee, a.terms, a.status, a.adminBy, a.adminSig,
      a.adminAt, a.compRep, a.compSig, a.compAt, a.from, a.to
    );

    db.prepare(`
      INSERT INTO company_agreement_history (id, agreement_id, event_type, actor, details)
      VALUES (?, ?, 'AGREEMENT_CREATED', 'Dr. Kavitha Rao (State Agri Admin)', ?)
    `).run(generateId('agh'), a.id, `Annual agreement ${a.num} drafted (Annual Fee ₹${a.annualFee.toLocaleString('en-IN')}, Commission ${a.commissionPct}%, Referral ₹${a.referralFee}).`);

    if (a.adminAt) {
      db.prepare(`
        INSERT INTO company_agreement_history (id, agreement_id, event_type, actor, details, created_at)
        VALUES (?, ?, 'ADMIN_SIGNED', ?, 'Digitally executed by authorized state administrator.', ?)
      `).run(generateId('agh'), a.id, a.adminBy || 'Admin', a.adminAt);
    }
    if (a.compAt) {
      db.prepare(`
        INSERT INTO company_agreement_history (id, agreement_id, event_type, actor, details, created_at)
        VALUES (?, ?, 'COMPANY_SIGNED', ?, 'Digitally executed by authorized partner company representative.', ?)
      `).run(generateId('agh'), a.id, a.compRep || 'Company Representative', a.compAt);
    }
  }

  // Seed inventory linked 1:1 with AGRI_PRODUCTS_CATALOGUE IDs
  const inventoryRows = [
    { id: 'prod-npk-19-19-19', comp: 'comp_iffco', sku: 'IFF-NPK-191919', price: 155, qty: 420, thresh: 60, batch: 'B26-NPK-44', exp: addDaysIso(240), avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-nano-urea-dap', comp: 'comp_iffco', sku: 'IFF-NANO-500', price: 225, qty: 18, thresh: 45, batch: 'B26-NU-12', exp: addDaysIso(160), avail: 'Low Stock', list: 'Active', reason: '' },
    { id: 'prod-organic-vermicompost', comp: 'comp_neemguard', sku: 'NG-VERMI-25K', price: 360, qty: 210, thresh: 40, batch: 'B26-VC-09', exp: addDaysIso(19), avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-fungicide-azoxy', comp: 'comp_bighaat', sku: 'BH-AZOXY-250', price: 590, qty: 95, thresh: 30, batch: 'B26-AZ-81', exp: addDaysIso(14), avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-bactericide-coc', comp: 'comp_bighaat', sku: 'BH-COC-500', price: 475, qty: 140, thresh: 35, batch: 'B25-COC-03', exp: addDaysIso(-12), avail: 'Available', list: 'Flagged', reason: 'Batch expired 12 days ago; quarantine replenishment pending company confirmation' },
    { id: 'prod-insecticide-neem', comp: 'comp_neemguard', sku: 'NG-AZAD-1L', price: 410, qty: 14, thresh: 35, batch: 'B26-NM-27', exp: addDaysIso(24), avail: 'Low Stock', list: 'Active', reason: '' },
    { id: 'prod-insecticide-coragen', comp: 'comp_bighaat', sku: 'BH-CHLOR-60', price: 790, qty: 88, thresh: 25, batch: 'B26-CR-55', exp: addDaysIso(290), avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-herbicide-shield', comp: 'comp_bighaat', sku: 'BH-HERB-1L', price: 560, qty: 0, thresh: 25, batch: 'B25-HB-18', exp: addDaysIso(-5), avail: 'Unavailable', list: 'Flagged', reason: 'Out of stock and legacy batch past shelf-life' },
    { id: 'prod-certified-seeds', comp: 'comp_bighaat', sku: 'BH-SEED-HYB', price: 390, qty: 16, thresh: 40, batch: 'B26-SD-71', exp: addDaysIso(22), avail: 'Low Stock', list: 'Active', reason: '' },
    { id: 'prod-paddy-ragi-seeds', comp: 'comp_bighaat', sku: 'BH-MIL-RAGI', price: 980, qty: 260, thresh: 45, batch: 'B26-RG-15', exp: addDaysIso(185), avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-mahindra-tractor', comp: 'comp_mahindra', sku: 'MAH-275DI', price: 785000, qty: 6, thresh: 2, batch: 'M26-EQ-01', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-vst-power-tiller', comp: 'comp_vst', sku: 'VST-130DI', price: 210000, qty: 9, thresh: 3, batch: 'V26-EQ-04', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-seed-sowing-machine', comp: 'comp_kisankraft', sku: 'KK-SEED-12', price: 11500, qty: 34, thresh: 10, batch: 'K26-EQ-11', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-paddy-transplanter', comp: 'comp_vst', sku: 'VST-PT-4R', price: 265000, qty: 3, thresh: 3, batch: 'V26-PT-02', exp: null, avail: 'Low Stock', list: 'Active', reason: '' },
    { id: 'prod-harvesting-machine', comp: 'comp_kisankraft', sku: 'KK-HARV-99', price: 24500, qty: 22, thresh: 8, batch: 'K26-HV-08', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-cultivator-implement', comp: 'comp_mahindra', sku: 'MAH-CULT-9T', price: 28500, qty: 15, thresh: 5, batch: 'M26-CL-06', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-power-weeder', comp: 'comp_kisankraft', sku: 'KK-WEED-7HP', price: 39500, qty: 7, thresh: 10, batch: 'K26-PW-14', exp: null, avail: 'Low Stock', list: 'Active', reason: '' },
    { id: 'prod-battery-sprayer', comp: 'comp_kisankraft', sku: 'KK-SPR-16L', price: 3150, qty: 145, thresh: 30, batch: 'K26-SP-32', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-drip-irrigation-kit', comp: 'comp_jain_kbl', sku: 'JN-DRIP-1AC', price: 24500, qty: 42, thresh: 12, batch: 'J26-DR-21', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-auto-irrigation-controller', comp: 'comp_jain_kbl', sku: 'JN-CTRL-IOT', price: 7800, qty: 19, thresh: 10, batch: 'J26-CT-09', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-kirloskar-water-pump', comp: 'comp_jain_kbl', sku: 'KBL-PUMP-5HP', price: 29500, qty: 28, thresh: 8, batch: 'KBL-WP-17', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-solar-water-pump', comp: 'comp_jain_kbl', sku: 'KBL-SOL-5HP', price: 268000, qty: 8, thresh: 4, batch: 'KBL-SL-03', exp: null, avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-soil-testing-kit', comp: 'comp_bighaat', sku: 'BH-SOIL-NPK', price: 1850, qty: 54, thresh: 15, batch: 'B26-SK-11', exp: addDaysIso(320), avail: 'Available', list: 'Active', reason: '' },
    { id: 'prod-greenhouse-equipment', comp: 'comp_bighaat', sku: 'BH-SHADE-50', price: 4800, qty: 0, thresh: 10, batch: 'B26-GH-05', exp: null, avail: 'Out of Stock', list: 'Active', reason: '' },
    { id: 'prod-agricultural-hand-tools', comp: 'comp_bighaat', sku: 'BH-TOOL-KIT', price: 890, qty: 112, thresh: 20, batch: 'B26-HT-40', exp: null, avail: 'Available', list: 'Active', reason: '' },
  ];

  for (const r of inventoryRows) {
    db.prepare(`
      INSERT INTO product_inventory (
        product_id, company_id, sku, unit_price, stock_quantity, reorder_threshold,
        batch_number, expiry_date, availability_status, listing_status, admin_flag_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(r.id, r.comp, r.sku, r.price, r.qty, r.thresh, r.batch, r.exp, r.avail, r.list, r.reason);
  }

  // Seed realistic marketplace orders over the past 6 months across Karnataka districts
  const orders = [
    { id: 'ord_001', farmer: 'usr_farmer_001', prod: 'prod-npk-19-19-19', comp: 'comp_iffco', dist: 'Mandya', qty: 18, price: 155, commPct: 5.5, refFee: 35, mAgo: 5, day: 8 },
    { id: 'ord_002', farmer: 'usr_farmer_002', prod: 'prod-fungicide-azoxy', comp: 'comp_bighaat', dist: 'Kolar', qty: 12, price: 590, commPct: 7.5, refFee: 45, mAgo: 5, day: 14 },
    { id: 'ord_003', farmer: 'usr_farmer_003', prod: 'prod-drip-irrigation-kit', comp: 'comp_jain_kbl', dist: 'Belagavi', qty: 2, price: 24500, commPct: 4.0, refFee: 250, mAgo: 5, day: 21 },
    { id: 'ord_004', farmer: 'usr_farmer_004', prod: 'prod-bactericide-coc', comp: 'comp_bighaat', dist: 'Shivamogga', qty: 15, price: 475, commPct: 7.5, refFee: 45, mAgo: 4, day: 6 },
    { id: 'ord_005', farmer: 'usr_farmer_005', prod: 'prod-paddy-ragi-seeds', comp: 'comp_bighaat', dist: 'Raichur', qty: 20, price: 980, commPct: 7.5, refFee: 45, mAgo: 4, day: 15 },
    { id: 'ord_006', farmer: 'usr_farmer_001', prod: 'prod-battery-sprayer', comp: 'comp_kisankraft', dist: 'Mandya', qty: 6, price: 3150, commPct: 4.5, refFee: 120, mAgo: 4, day: 22 },
    { id: 'ord_007', farmer: 'usr_farmer_002', prod: 'prod-insecticide-neem', comp: 'comp_neemguard', dist: 'Kolar', qty: 24, price: 410, commPct: 8.0, refFee: 30, mAgo: 3, day: 5 },
    { id: 'ord_008', farmer: 'usr_farmer_003', prod: 'prod-nano-urea-dap', comp: 'comp_iffco', dist: 'Belagavi', qty: 35, price: 225, commPct: 5.5, refFee: 35, mAgo: 3, day: 12 },
    { id: 'ord_009', farmer: 'usr_farmer_004', prod: 'prod-power-weeder', comp: 'comp_kisankraft', dist: 'Shivamogga', qty: 2, price: 39500, commPct: 4.5, refFee: 120, mAgo: 3, day: 19 },
    { id: 'ord_010', farmer: 'usr_farmer_005', prod: 'prod-insecticide-coragen', comp: 'comp_bighaat', dist: 'Raichur', qty: 14, price: 790, commPct: 7.5, refFee: 45, mAgo: 2, day: 4 },
    { id: 'ord_011', farmer: 'usr_farmer_001', prod: 'prod-certified-seeds', comp: 'comp_bighaat', dist: 'Mandya', qty: 28, price: 390, commPct: 7.5, refFee: 45, mAgo: 2, day: 11 },
    { id: 'ord_012', farmer: 'usr_farmer_002', prod: 'prod-organic-vermicompost', comp: 'comp_neemguard', dist: 'Kolar', qty: 40, price: 360, commPct: 8.0, refFee: 30, mAgo: 2, day: 18 },
    { id: 'ord_013', farmer: 'usr_farmer_003', prod: 'prod-kirloskar-water-pump', comp: 'comp_jain_kbl', dist: 'Belagavi', qty: 2, price: 29500, commPct: 4.0, refFee: 250, mAgo: 2, day: 25 },
    { id: 'ord_014', farmer: 'usr_farmer_001', prod: 'prod-npk-19-19-19', comp: 'comp_iffco', dist: 'Mandya', qty: 45, price: 155, commPct: 5.5, refFee: 35, mAgo: 1, day: 3 },
    { id: 'ord_015', farmer: 'usr_farmer_002', prod: 'prod-fungicide-azoxy', comp: 'comp_bighaat', dist: 'Kolar', qty: 22, price: 590, commPct: 7.5, refFee: 45, mAgo: 1, day: 9 },
    { id: 'ord_016', farmer: 'usr_farmer_005', prod: 'prod-paddy-ragi-seeds', comp: 'comp_bighaat', dist: 'Raichur', qty: 30, price: 980, commPct: 7.5, refFee: 45, mAgo: 1, day: 14 },
    { id: 'ord_017', farmer: 'usr_farmer_004', prod: 'prod-seed-sowing-machine', comp: 'comp_kisankraft', dist: 'Shivamogga', qty: 4, price: 11500, commPct: 4.5, refFee: 120, mAgo: 1, day: 20 },
    { id: 'ord_018', farmer: 'usr_farmer_003', prod: 'prod-vst-power-tiller', comp: 'comp_vst', dist: 'Belagavi', qty: 1, price: 210000, commPct: 4.0, refFee: 200, mAgo: 1, day: 24 },
    { id: 'ord_019', farmer: 'usr_farmer_001', prod: 'prod-insecticide-coragen', comp: 'comp_bighaat', dist: 'Mandya', qty: 18, price: 790, commPct: 7.5, refFee: 45, mAgo: 0, day: 2 },
    { id: 'ord_020', farmer: 'usr_farmer_002', prod: 'prod-nano-urea-dap', comp: 'comp_iffco', dist: 'Kolar', qty: 50, price: 225, commPct: 5.5, refFee: 35, mAgo: 0, day: 5 },
    { id: 'ord_021', farmer: 'usr_farmer_005', prod: 'prod-herbicide-shield', comp: 'comp_bighaat', dist: 'Raichur', qty: 16, price: 560, commPct: 7.5, refFee: 45, mAgo: 0, day: 7 },
    { id: 'ord_022', farmer: 'usr_farmer_004', prod: 'prod-bactericide-coc', comp: 'comp_bighaat', dist: 'Shivamogga', qty: 20, price: 475, commPct: 7.5, refFee: 45, mAgo: 0, day: 9 },
    { id: 'ord_023', farmer: 'usr_farmer_003', prod: 'prod-drip-irrigation-kit', comp: 'comp_jain_kbl', dist: 'Belagavi', qty: 3, price: 24500, commPct: 4.0, refFee: 250, mAgo: 0, day: 11 },
    { id: 'ord_024', farmer: 'usr_farmer_001', prod: 'prod-organic-vermicompost', comp: 'comp_neemguard', dist: 'Mandya', qty: 32, price: 360, commPct: 8.0, refFee: 30, mAgo: 0, day: 13 },
  ];

  for (const o of orders) {
    const gross = Math.round(o.qty * o.price);
    const comm = Math.round(gross * (o.commPct / 100));
    const orderDate = monthDateIso(o.mAgo, o.day);
    db.prepare(`
      INSERT INTO marketplace_orders (
        id, farmer_id, product_id, company_id, district, quantity, unit_price,
        gross_amount, commission_percent, commission_amount, qualifying_referral_fee,
        payment_status, order_status, order_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Completed', 'Delivered', ?)
    `).run(o.id, o.farmer, o.prod, o.comp, o.dist, o.qty, o.price, gross, o.commPct, comm, o.refFee, orderDate);
  }
}
