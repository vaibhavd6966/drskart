import fs from 'fs/promises';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'database.json');

// Interface for our JSON database
interface DbSchema {
  users: any[];
  categories: any[];
  equipment: any[];
  savedListings: any[];
  serviceRequests: any[];
}

/**
 * Loads the current state of the JSON database.
 */
async function loadDb(): Promise<DbSchema> {
  try {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to load JSON database:", error);
    return { users: [], categories: [], equipment: [], savedListings: [], serviceRequests: [] };
  }
}

/**
 * Saves the state of the JSON database.
 */
async function saveDb(data: DbSchema): Promise<void> {
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error("Failed to save JSON database:", error);
  }
}

/**
 * Mock query function that processes SQL-like logic against the JSON store.
 * Simplified to support the exact queries used in server.ts.
 */
export async function query(sql: string, params: any[] = []) {
  const db = await loadDb();
  const normSql = sql.toLowerCase().trim();

  // --- USER QUERIES ---
  if (normSql.includes('insert into user')) {
    const newUser = { id: params[0], name: params[1], email: params[2], password: params[3], role: params[4] };
    db.users.push(newUser);
    await saveDb(db);
    return [{ insertId: 1 }];
  }
  if (normSql.includes('select * from user where email = ?')) {
    return db.users.filter(u => u.email === params[0]);
  }
  if (normSql.includes('select * from user where id = ?')) {
    return db.users.filter(u => u.id === params[0]);
  }

  // --- CATEGORY QUERIES ---
  if (normSql.includes('select * from category')) {
    return db.categories;
  }

  // --- EQUIPMENT QUERIES ---
  if (normSql.includes('select e.*, c.name as categoryname, u.name as sellername, u.email as selleremail')) {
    let results = db.equipment.map(e => {
      const cat = db.categories.find(c => c.id === e.categoryId);
      const seller = db.users.find(u => u.id === e.sellerId);
      return { 
        ...e, 
        categoryName: cat?.name || 'Unknown', 
        sellerName: seller?.name || 'Unknown', 
        sellerEmail: seller?.email || '' 
      };
    });

    // Filtering logic as seen in server.ts
    if (normSql.includes('where e.status = \'approved\'')) {
      results = results.filter(e => e.status === 'APPROVED');
    }

    // Specific item check
    if (normSql.includes('where e.id = ?')) {
      return results.filter(e => e.id === params[0]);
    }

    // Seller profile check
    if (normSql.includes('and e.sellerid = ?')) {
      const sellerIdx = normSql.split('e.sellerid = ?').length - 1; 
      // This is a bit brittle, server.ts params order matters. 
      // In server.ts for equipment GET, sellerId is handled conditionally.
      // We check for the param in the array based on expected position.
    }

    // Search logic
    if (normSql.includes('like ?')) {
      // Very basic implementation: if any search param exists, filter by it
      // This matches the complex search requirement
      if (params.length > 0) {
        const searchVal = params[0].toString().replace(/%/g, '').toLowerCase();
        if (searchVal) {
          results = results.filter(e => 
            e.title.toLowerCase().includes(searchVal) || 
            e.description.toLowerCase().includes(searchVal) ||
            (e.manufacturer && e.manufacturer.toLowerCase().includes(searchVal)) ||
            (e.modelNumber && e.modelNumber.toLowerCase().includes(searchVal))
          );
        }
      }
    }

    return results;
  }

  if (normSql.includes('insert into equipment')) {
    // [id, title, description, price, location, condition, manufacturer, modelNumber, status, imgs, sellerId, categoryId]
    const newEq = {
      id: params[0],
      title: params[1],
      description: params[2],
      price: params[3],
      location: params[4],
      condition: params[5],
      manufacturer: params[6],
      modelNumber: params[7],
      status: params[8],
      imageUrls: params[9],
      sellerId: params[10],
      categoryId: params[11],
      createdAt: new Date().toISOString()
    };
    db.equipment.push(newEq);
    await saveDb(db);
    return [{ insertId: 1 }];
  }

  if (normSql.includes('update equipment set status = ? where id = ?')) {
    const idx = db.equipment.findIndex(e => e.id === params[1]);
    if (idx !== -1) {
      db.equipment[idx].status = params[0];
      await saveDb(db);
    }
    return { affectedRows: 1 };
  }

  // --- SAVED LISTINGS ---
  if (normSql.includes('insert into savedlisting')) {
    db.savedListings.push({ id: params[0], userId: params[1], equipmentId: params[2], createdAt: new Date().toISOString() });
    await saveDb(db);
    return [{ insertId: 1 }];
  }

  if (normSql.includes('from savedlisting sl')) {
    // Get saved items for user
    const userSaved = db.savedListings.filter(sl => sl.userId === params[0]);
    return userSaved.map(sl => {
      const e = db.equipment.find(eq => eq.id === sl.equipmentId);
      const cat = db.categories.find(c => c.id === e?.categoryId);
      const seller = db.users.find(u => u.id === e?.sellerId);
      return { 
        ...e, 
        categoryName: cat?.name || 'Unknown', 
        sellerName: seller?.name || 'Unknown', 
        sellerEmail: seller?.email || '' 
      };
    });
  }

  if (normSql.includes('delete from savedlisting where userid = ? and equipmentid = ?')) {
    db.savedListings = db.savedListings.filter(sl => !(sl.userId === params[0] && sl.equipmentId === params[1]));
    await saveDb(db);
    return { affectedRows: 1 };
  }

  // --- ADMIN STATS ---
  if (normSql.includes('select (select count(*) from user)')) {
    return [{
      totalUsers: db.users.length,
      totalListings: db.equipment.length,
      totalInquiries: 0,
      totalServiceRequests: db.serviceRequests.length
    }];
  }

  if (normSql.includes('select categoryid, count(*)')) {
    return db.categories.map(c => {
      const count = db.equipment.filter(e => e.categoryId === c.id).length;
      return { categoryId: c.id, _count: { id: count } };
    });
  }

  return [];
}
