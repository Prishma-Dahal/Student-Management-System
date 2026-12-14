const fs = require('fs');
const path = require('path');
require('dotenv').config();

const apiUrl = process.env.API_URL;

if (!apiUrl) {
    throw new Error('API_URL is missing from the .env file');
}

const environmentContent = `
export const environment = {
  apiUrl: '${apiUrl}'
};
`;

const directory = path.join(__dirname, '../src/environments');

fs.mkdirSync(directory, { recursive: true });

fs.writeFileSync(
    path.join(directory, 'environment.ts'),
    environmentContent.trim()
);

//console.log('Angular environment file generated successfully.');