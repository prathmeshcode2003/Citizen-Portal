
async function getPaths() {
  try {
    const res = await fetch('http://localhost:5268/swagger/v1/swagger.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const swagger = await res.json();
    const paths = Object.keys(swagger.paths);
    console.log(JSON.stringify(paths, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  }
}
getPaths();
