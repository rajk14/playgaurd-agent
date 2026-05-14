const https = require('https');

// Read API key from command line argument
const apiKey = process.argv[2];

if (!apiKey) {
  console.error('Error: Please provide your Gemini API key as an argument.');
  console.log('Usage: node list_models.cjs <YOUR_API_KEY>');
  process.exit(1);
}

const options = {
  hostname: 'generativelanguage.googleapis.com',
  path: `/v1beta/models?key=${apiKey}`,
  method: 'GET'
};

const req = https.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 200) {
      const json = JSON.parse(data);
      console.log('--- Available Gemini Models ---');
      json.models.forEach(model => {
        console.log(`- ${model.name} (${model.displayName})`);
      });
    } else {
      console.error(`API Error (${res.statusCode}):`, data);
    }
  });
});

req.on('error', (e) => {
  console.error('Connection Error:', e.message);
});

req.end();
