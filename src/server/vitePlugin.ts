import type { Plugin } from 'vite';
import * as geminiService from './geminiService';

export function agriMitraBackendPlugin(): Plugin {
  return {
    name: 'agrimitra-backend-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/gemini/')) {
          return next();
        }

        const endpoint = req.url.replace('/api/gemini/', '').split('?')[0];

        // Read POST body
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });

          req.on('end', async () => {
            try {
              const data = body ? JSON.parse(body) : {};
              let result: any = null;

              if (endpoint === 'disease-detect') {
                result = await geminiService.detectPlantDisease(
                  data.imageBase64,
                  data.mimeType,
                  data.userNotes,
                  data.lang
                );
              } else if (endpoint === 'pest-detect') {
                result = await geminiService.detectPest(
                  data.imageBase64,
                  data.mimeType,
                  data.lang
                );
              } else if (endpoint === 'soil-image') {
                result = await geminiService.analyzeSoilVisual(
                  data.imageBase64,
                  data.mimeType,
                  data.lang
                );
              } else if (endpoint === 'growth-monitor') {
                result = await geminiService.monitorGrowth(
                  data.imageBase64,
                  data.mimeType,
                  data.cropName,
                  data.previousStage,
                  data.lang
                );
              } else if (endpoint === 'chat') {
                result = await geminiService.askFarmingChatbot(
                  data.message,
                  data.history,
                  data.lang
                );
              } else if (endpoint === 'crop-recommend') {
                result = await geminiService.recommendCrops(data, data.lang);
              } else if (endpoint === 'yield-predict') {
                result = await geminiService.predictYield(data, data.lang);
              } else if (endpoint === 'water-requirement') {
                result = await geminiService.predictWater(data, data.lang);
              } else if (endpoint === 'fertilizer-ai') {
                result = await geminiService.recommendFertilizerAI(data, data.lang);
              } else {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'ENDPOINT_NOT_FOUND' }));
                return;
              }

              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(result));
            } catch (err: any) {
              console.error('API Error in endpoint', endpoint, err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'INTERNAL_ERROR', message: err?.message || 'Server error' }));
            }
          });
        } else {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }));
        }
      });
    },
  };
}
