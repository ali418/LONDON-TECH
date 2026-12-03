// Script to diagnose profit issue on 2026-02-06
const { Sequelize } = require('sequelize');
const fs = require('fs');

// Read the local .env if exists
let databaseUrl = null;

const envPaths = [
  'D:/projet/njeeda/backend/.env',
  'D:/projet/njeeda/.env',
];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) return;
      const key = line.substring(0, eqIdx).trim();
      const val = line.substring(eqIdx + 1).trim();
      if (key === 'DATABASE_URL' && val && !val.includes('${')) {
        databaseUrl = val;
      }
    });
    if (databaseUrl) {
      console.log(`Found DATABASE_URL in: ${envPath}`);
      break;
    }
  }
}

if (!databaseUrl) {
  // Try local postgres
  console.log('No DATABASE_URL found. Trying local postgres...');
}

let sequelize;
if (databaseUrl) {
  console.log('Connecting via DATABASE_URL:', databaseUrl.substring(0, 40) + '...\n');
  sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: { ssl: { require: true, rejectUnauthorized: false } }
  });
} else {
  console.log('Connecting to localhost...\n');
  sequelize = new Sequelize('grocery_management', 'postgres', 'postgres', {
    host: 'localhost',
    port: 5432,
    dialect: 'postgres',
    logging: false,
  });
}

async function diagnose() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected!\n');

    // Step 1: Find available dates
    console.log('=== AVAILABLE SALE DATES (Last 15) ===');
    const [dates] = await sequelize.query(`
      SELECT DISTINCT DATE(sale_date) as sale_date, COUNT(*) as count
      FROM sales
      WHERE status = 'completed'
      GROUP BY DATE(sale_date)
      ORDER BY sale_date DESC
      LIMIT 15
    `);
    dates.forEach(d => console.log(`  ${d.sale_date} -> ${d.count} sales`));

    // Step 2: Check on 2026-02-06 specifically
    console.log('\n=== SALE ITEMS ON 2026-02-06 ===');
    const [items] = await sequelize.query(`
      SELECT 
        p.name as product_name,
        p.cost::numeric as unit_cost,
        p.price::numeric as unit_price,
        si.quantity,
        si.subtotal::numeric as revenue,
        (p.cost::numeric * si.quantity) as total_cost,
        (si.subtotal::numeric - p.cost::numeric * si.quantity) as profit,
        s.id as sale_id,
        s.sale_date
      FROM sale_items si
      JOIN products p ON p.id = si.product_id
      JOIN sales s ON s.id = si.sale_id
      WHERE DATE(s.sale_date) = '2026-02-06'
        AND s.status = 'completed'
      ORDER BY total_cost DESC NULLS LAST
    `);

    if (items.length === 0) {
      console.log('❗ No items found for 2026-02-06');
    } else {
      let totalRev = 0, totalCost = 0;
      items.forEach(item => {
        const profit = parseFloat(item.profit || 0);
        const sign = profit >= 0 ? '✅' : '❌';
        console.log(`${sign} ${item.product_name}`);
        console.log(`   unit_cost=${item.unit_cost}, qty=${item.quantity}`);
        console.log(`   revenue=${parseFloat(item.revenue).toLocaleString()}, total_cost=${parseFloat(item.total_cost).toLocaleString()}, profit=${profit.toLocaleString()}`);
        totalRev += parseFloat(item.revenue || 0);
        totalCost += parseFloat(item.total_cost || 0);
      });

      console.log('\n--- TOTAL SUMMARY ---');
      console.log(`Total Revenue: ${totalRev.toLocaleString()}`);
      console.log(`Total Cost:    ${totalCost.toLocaleString()}`);
      console.log(`Total Profit:  ${(totalRev - totalCost).toLocaleString()}`);
      console.log(`Margin:        ${totalRev > 0 ? (((totalRev - totalCost) / totalRev) * 100).toFixed(1) : 0}%`);
    }

    // Step 3: Find any sale items with costs > revenue
    console.log('\n=== ITEMS WHERE COST > REVENUE (Negative Profit) ===');
    const [negItems] = await sequelize.query(`
      SELECT 
        p.name,
        p.cost::numeric as unit_cost,
        p.price::numeric as price,
        si.quantity,
        si.subtotal::numeric as revenue,
        (p.cost::numeric * si.quantity) as total_cost,
        DATE(s.sale_date) as date
      FROM sale_items si
      JOIN products p ON p.id = si.product_id
      JOIN sales s ON s.id = si.sale_id
      WHERE s.status = 'completed'
        AND p.cost IS NOT NULL
        AND (p.cost::numeric * si.quantity) > si.subtotal::numeric
      ORDER BY ((p.cost::numeric * si.quantity) - si.subtotal::numeric) DESC
      LIMIT 20
    `);
    
    if (negItems.length === 0) {
      console.log('✅ No items with cost > revenue found');
    } else {
      console.log(`⚠️  Found ${negItems.length} items where cost > revenue:`);
      negItems.forEach(i => {
        const loss = parseFloat(i.total_cost) - parseFloat(i.revenue);
        console.log(`  ❌ ${i.name} [${i.date}]: cost/unit=${i.unit_cost}, qty=${i.quantity}, revenue=${parseFloat(i.revenue).toLocaleString()}, total_cost=${parseFloat(i.total_cost).toLocaleString()}, LOSS=${loss.toLocaleString()}`);
      });
    }

  } catch (err) {
    console.error('❌ Connection Error:', err.message);
    if (err.original) console.error('Detail:', err.original.message);
  } finally {
    await sequelize.close();
  }
}

diagnose();
