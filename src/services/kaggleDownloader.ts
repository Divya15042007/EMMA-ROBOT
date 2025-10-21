import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const DOWNLOAD_DIR = path.join(__dirname, '../../downloads');

if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

async function downloadFromKaggle() {
  let browser;
  try {
    console.log(' Starting Kaggle download process...');

    browser = await chromium.launch({ headless: false });
    const context = await browser.newContext({
      acceptDownloads: true,
    });
    const page = await context.newPage();

    // Step 1: Navigate to Kaggle homepage
    console.log(' Navigating to Kaggle...');
    await page.goto('https://www.kaggle.com/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    // Step 2: Check if already logged in
    console.log(' Checking login status...');
    const isLoggedIn = await page.evaluate(() => {
      return !!document.querySelector('[data-testid="profileIcon"]');
    });

    if (!isLoggedIn) {
      console.log(' Not logged in, proceeding with login...');

      // Navigate to login page
      await page.goto('https://www.kaggle.com/account/login', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(3000);

      // Click "Sign in with Email" button
      console.log(' Clicking "Sign in with Email" button...');
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(btn => btn.textContent?.includes('Sign in with Email'));
        if (btn) {
          (btn as HTMLElement).click();
        }
      });
      console.log(' Clicked "Sign in with Email"');
      await page.waitForTimeout(4000);

      // Debug: Print all inputs on the page
      console.log(' Debugging: Checking for input fields...');
      const inputInfo = await page.evaluate(() => {
        const inputs = Array.from(document.querySelectorAll('input'));
        return inputs.map((inp: any) => ({
          type: inp.type,
          name: inp.name,
          id: inp.id,
          placeholder: inp.placeholder,
          visible: inp.offsetParent !== null
        }));
      });
      console.log(' Found inputs:', inputInfo);

      // Fill email using name selector
      console.log(' Filling email...');
      await page.fill('input[name="email"]', process.env.KAGGLE_EMAIL!);
      console.log(' Email entered');
      await page.waitForTimeout(1000);

      // Fill password using name selector
      console.log(' Filling password...');
      await page.fill('input[name="password"]', process.env.KAGGLE_PASSWORD!);
      console.log(' Password entered');
      await page.waitForTimeout(1000);

      // Click submit button
      console.log(' Submitting login form...');
      const submitButton = await page.$('button[type="submit"]');
      if (submitButton) {
        await submitButton.click();
      } else {
        throw new Error('Could not find submit button');
      }

      // Wait for login to complete
      console.log(' Waiting for login to complete...');
      await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 }).catch(() => {
        console.log('Navigation completed or timeout reached');
      });
      await page.waitForTimeout(3000);
    } else {
      console.log(' Already logged in!');
    }

    // Step 3: Navigate to dataset
    console.log(' Navigating to dataset...');
    const datasetUrl = 'https://www.kaggle.com/datasets/thedevastator/us-baby-names-by-year-of-birth?select=babyNamesUSYOB-full.csv';
    await page.goto(datasetUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);

    // Step 4: Scroll down and find the download icon
    console.log('📜 Scrolling down to see download icon...');
    await page.evaluate(() => {
      window.scrollBy(0, 300);
    });
    await page.waitForTimeout(2000);

    // Debug: Log all elements with download-like attributes
    console.log('🔍 Scanning for download buttons...');
    const downloadElements = await page.evaluate(() => {
      const allElements = Array.from(document.querySelectorAll('*'));
      return allElements
        .filter(el => {
          const ariaLabel = el.getAttribute('aria-label') || '';
          const title = el.getAttribute('title') || '';
          const dataTestId = el.getAttribute('data-testid') || '';
          return ariaLabel.toLowerCase().includes('download') || 
                 title.toLowerCase().includes('download') ||
                 dataTestId.toLowerCase().includes('download');
        })
        .map((el: any) => ({
          tag: el.tagName,
          ariaLabel: el.getAttribute('aria-label'),
          title: el.getAttribute('title'),
          dataTestId: el.getAttribute('data-testid'),
          class: el.className.substring(0, 50)
        }));
    });
    
    console.log('📋 Found download elements:', JSON.stringify(downloadElements, null, 2));

    // Start listening for download BEFORE clicking
    console.log('⏳ Setting up download listener...');
    const downloadPromise = page.waitForEvent('download', { timeout: 20000 });

    // Click the first download button/icon found
    console.log('Clicking download element...');
    await page.evaluate(() => {
      const allElements = Array.from(document.querySelectorAll('*'));
      const downloadEl = allElements.find(el => {
        const ariaLabel = el.getAttribute('aria-label') || '';
        const title = el.getAttribute('title') || '';
        return ariaLabel.toLowerCase().includes('download') || 
               title.toLowerCase().includes('download');
      }) as HTMLElement;
      
      if (downloadEl) {
        downloadEl.click();
      }
    });

    await page.waitForTimeout(2000);

    // Wait for download to start
    console.log(' Waiting for download to start...');
    const download = await downloadPromise;
    const filename = await download.suggestedFilename();

    console.log(` Downloading: ${filename}`);
    const filePath = path.join(DOWNLOAD_DIR, filename);
    await download.saveAs(filePath);

    console.log(` File downloaded successfully!`);
    console.log(` Location: ${filePath}`);

    await context.close();
    await browser.close();

    return filePath;

  } catch (error) {
    console.error(' Error during Kaggle download:', error);
    if (browser) {
      await browser.close();
    }
    throw error;
  }
}

export default downloadFromKaggle;