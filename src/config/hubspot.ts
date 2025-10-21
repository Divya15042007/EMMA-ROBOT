import { Client } from '@hubspot/api-client';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.HUBSPOT_API_KEY) {
  throw new Error('HUBSPOT_API_KEY is not defined in environment variables');
}

export const hubspotClient = new Client({
  accessToken: process.env.HUBSPOT_API_KEY,
});

export default hubspotClient;
