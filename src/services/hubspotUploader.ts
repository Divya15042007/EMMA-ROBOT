import axios from 'axios';
import { BabyName } from '../models';
import dotenv from 'dotenv';

dotenv.config();

const HUBSPOT_API_KEY = process.env.HUBSPOT_API_KEY;
const HUBSPOT_API_URL = 'https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert';

async function uploadToHubSpot() {
  try {
    if (!HUBSPOT_API_KEY) {
      throw new Error('HUBSPOT_API_KEY not found in .env file');
    }

    console.log(' Uploading to HubSpot...');

    const allRecords = await BabyName.findAll({
      attributes: ['name', 'sex'],
      raw: true,
      limit: 100, 
    });

    if (allRecords.length === 0) {
      console.log(' No records to upload');
      return 0;
    }

    const contacts = allRecords.map((record: any, index: number) => ({
      idProperty: 'email',
      id: `${record.name.toLowerCase().replace(/\s+/g, '')}.${index}@babynames-demo.com`,
      properties: {
        email: `${record.name.toLowerCase().replace(/\s+/g, '')}.${index}@babynames-demo.com`,
        firstname: record.name,
        lastname: record.sex === 'M' ? 'Male' : 'Female',
        hs_lead_status: 'NEW',
      },
    }));

    const BATCH_SIZE = 100;
    let uploadedCount = 0;
    let failedCount = 0;

    for (let i = 0; i < contacts.length; i += BATCH_SIZE) {
      const batch = contacts.slice(i, i + BATCH_SIZE);

      try {
        await axios.post(HUBSPOT_API_URL, {
          inputs: batch,
        }, {
          headers: {
            'Authorization': `Bearer ${HUBSPOT_API_KEY}`,
            'Content-Type': 'application/json',
          },
        });

        uploadedCount += batch.length;
        console.log(` ✅ Batch ${Math.floor(i / BATCH_SIZE) + 1} upserted: ${batch.length} contacts`);
      } catch (error: any) {
        failedCount += batch.length;
        console.error(` ❌ Batch ${Math.floor(i / BATCH_SIZE) + 1} failed:`, error.response?.data?.message || error.message);
        
        // Log detailed error for debugging
        if (error.response?.data) {
          console.error(' Error details:', JSON.stringify(error.response.data, null, 2));
        }
      }
    }

    console.log(`\n 📊 HubSpot Upload Summary:`);
    console.log(`   ✅ Successfully uploaded: ${uploadedCount} contacts`);
    console.log(`   ❌ Failed: ${failedCount} contacts`);
    
    return uploadedCount;

  } catch (error: any) {
    console.error(' ❌ HubSpot upload error:', error.response?.data || error.message);
    if (error.response?.data) {
      console.error(' Full error:', JSON.stringify(error.response.data, null, 2));
    }
    return 0;
  }
}

export default uploadToHubSpot;