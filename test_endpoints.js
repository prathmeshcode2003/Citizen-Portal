
const endpoints = [
  '/Area',
  '/SubArea',
  '/WaterRate',
  '/RateMaster',
  '/WaterRateMaster',
  '/BillingCycleMaster',
  '/ConnectionCategory',
  '/ConnectionType',
  '/PipeSize',
  '/PipeSizeMaster',
  '/zone-master',
  '/ward-master',
  '/rate-master',
  '/billing-cycle-master'
];

const BASE_URL = 'http://localhost:5268/api';

async function test() {
  for (const ep of endpoints) {
    try {
      const url = BASE_URL + ep;
      const options = {
        method: 'GET',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }
      };
      
      const res = await fetch(url, options);
      console.log(`Endpoint: ${ep} -> Status: ${res.status}`);
      
      const lowerEp = ep.toLowerCase();
      if (lowerEp !== ep) {
        const res3 = await fetch(BASE_URL + lowerEp, options);
        console.log(`Endpoint: ${lowerEp} -> Status: ${res3.status}`);
      }
      
    } catch (e) {
      console.log(`Endpoint: ${ep} -> FAILED: ${e.message}`);
    }
  }
}

test();
