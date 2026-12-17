const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

async function runSeeds() {
  console.log('🌱 [Seed Runner] Seeding Copper Crema café data...');
  const client = await pool.connect();

  try {
    const seedsDir = path.join(__dirname, 'seeds');
    if (!fs.existsSync(seedsDir)) {
      console.log('⚠️ [Seed Runner] No seeds directory found.');
      return;
    }

    const files = fs
      .readdirSync(seedsDir)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    for (const file of files) {
      console.log(`⏳ [Executing Seed] ${file}...`);
      const filePath = path.join(seedsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('COMMIT');
        console.log(`✅ [Seeded] Successfully executed: ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`❌ [Failed] Error executing seed ${file}:`, err.message);
        throw err;
      }
    }

    // Verify key counts
    const { rows: userCount } = await client.query('SELECT COUNT(*) FROM users');
    const { rows: catCount } = await client.query('SELECT COUNT(*) FROM categories');
    const { rows: prodCount } = await client.query('SELECT COUNT(*) FROM products');
    const { rows: lowStockCount } = await client.query('SELECT COUNT(*) FROM products WHERE stock_quantity <= reorder_threshold');
    const { rows: custCount } = await client.query('SELECT COUNT(*) FROM customers');
    const { rows: suppCount } = await client.query('SELECT COUNT(*) FROM suppliers');
    const { rows: movementCount } = await client.query('SELECT COUNT(*) FROM stock_movements');

    console.log('\n📊 [Database Seed Verification Summary]');
    console.log(`• Staff Users:       ${userCount[0].count} (admin@coppercrema.com, barista@coppercrema.com)`);
    console.log(`• Categories:        ${catCount[0].count} (Hot, Cold, Bakery, Sandwiches, Retail Beans)`);
    console.log(`• Products:          ${prodCount[0].count} items (₱120 – ₱750 PHP realistic pricing)`);
    console.log(`• Low-Stock Triggers:${lowStockCount[0].count} items flagged for reorder`);
    console.log(`• Customers:         ${custCount[0].count} loyalty program members`);
    console.log(`• Suppliers:         ${suppCount[0].count} regional roastery & farm partners`);
    console.log(`• Stock Movements:   ${movementCount[0].count} ledger audit entries`);
    console.log('🎉 [Seed Runner] All seeds successfully applied!\n');
  } catch (err) {
    console.error('💥 [Seed Runner] Fatal error:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    if (require.main === module) {
      await pool.end();
    }
  }
}

if (require.main === module) {
  runSeeds();
}

module.exports = { runSeeds };
