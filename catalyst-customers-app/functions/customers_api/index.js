'use strict';

/**
 * Customers API — Advanced I/O function
 *
 * Routes:
 *   GET /server/customers_api/    → returns all customers (paginated under the hood)
 *
 * Hits the `Customers` table (table_id 52157000000034001) created earlier in the
 * Catalyst Data Store and returns the rows as JSON.
 *
 * The Catalyst SDK is auto-initialized via the `catalystApp` parameter — no
 * manual init needed inside the handler.
 */

module.exports = async (catalystApp, context, req, res) => {
  // CORS — Slate frontend lives on the same project so this is mostly defensive.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const zcql = catalystApp.zcql();

    // ZCQL caps SELECT at 300 rows per call with no error — paginate in case the
    // table grows beyond that. For the seed dataset of 5 rows this loops once.
    const PAGE = 300;
    let offset = 0;
    const allRows = [];

    while (true) {
      const baseQuery =
        'SELECT ROWID, name, email, phone, city, signup_date, CREATEDTIME ' +
        'FROM Customers ' +
        `LIMIT ${offset}, ${PAGE}`;

      const result = await zcql.executeZCQLQuery(baseQuery);
      const rows = result.map((r) => r.Customers);

      if (rows.length === 0) break;
      allRows.push(...rows);
      if (rows.length < PAGE) break;
      offset += PAGE;
    }

    res.status(200).json({
      count: allRows.length,
      customers: allRows,
    });
  } catch (err) {
    console.error('Failed to fetch customers:', err);
    res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
    });
  }
};
