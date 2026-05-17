const fs = require('fs');
let c = fs.readFileSync('src/App.tsx', 'utf8');

// Adjust relative imports down one level since moving to src/components/
c = c.replace(/from '\.\/hooks/g, "from '../hooks");
c = c.replace(/from '\.\/components\/editor/g, "from './editor");
c = c.replace(/from '\.\/components\/layout/g, "from './layout");
c = c.replace(/from '\.\/components\/dashboard/g, "from './dashboard");
c = c.replace(/from '\.\/lib\/algorithms/g, "from '../lib/algorithms");

// Transform the component declaration
c = c.replace(/function App\(\) \{/, "export const DAAVisualizer = () => {");
c = c.replace(/export default App;/, "");

fs.writeFileSync('src/components/DAAVisualizer.tsx', c);
console.log("DAAVisualizer extracted.");
