import { Elysia, t } from 'elysia';
import { Database } from 'bun:sqlite';
import { staticPlugin } from '@elysiajs/static';
import nunjucks from 'nunjucks';

// --- 1. CONFIGURATION ---
const appType = 'Monolith Bun';
const PORT = 3000;

// --- 2. DATABASE SETUP ---
// Adopt schema from reference: carname, carbrand, carmodel, carprice
const db = new Database('cars.db');

db.query(`
    CREATE TABLE IF NOT EXISTS TBCars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        carname TEXT,
        carbrand TEXT,
        carmodel TEXT,
        carprice TEXT
    )
`).run();

// Prepare statements
const queries = {
    getAll: db.query('SELECT * FROM TBCars'),
    insert: db.query('INSERT INTO TBCars (carname, carbrand, carmodel, carprice) VALUES ($name, $brand, $model, $price)'),
    deleteByName: db.query('DELETE FROM TBCars WHERE carname = $name'),
    // Additional helpers if needed
    getByName: db.query('SELECT * FROM TBCars WHERE carname = $name')
};

// --- 3. TEMPLATE ENGINE SETUP ---
nunjucks.configure('templates', { autoescape: true });

// Helper to render templates with common variables
const render = (template: string, data: object = {}) => {
    return nunjucks.render(template, { 
        appType, 
        url_for: (route: string) => {
            // Simple mock of url_for
            const routes: Record<string, string> = {
                'createcar': '/createcar',
                'readcar': '/readcar',
                'updatecar': '/updatecar',
                'deletecar': '/deletecar',
                'searchcar': '/searchcar',
                'createcarsave': '/createcarsave',
                'deletecarsave': '/deletecarsave',
                'help': '/help'
            };
            return routes[route] || '#';
        },
        ...data 
    });
};

// --- 4. ELYSIA APP ---
const app = new Elysia()
    .onRequest(({ request }) => {
        console.log(`${request.method} ${request.url}`);
    })
    .onError(({ error }) => {
        console.error(error);
    })
    // Serve static files from 'static' directory
    .use(staticPlugin({
        assets: 'static',
        prefix: '/static'
    }))
    
    // --- ROUTES ---

    // 1. Home
    .get('/', () => {
        return new Response(render('index.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 2. Create Car (Form)
    .get('/createcar', () => {
        return new Response(render('createcar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 3. Create Car (Save)
    .post('/createcarsave', ({ body }) => {
        // Extract form data
        const { carName, carBrand, carModel, carPrice } = body as any;
        
        // Save to DB
        queries.insert.run({
            $name: carName,
            $brand: carBrand,
            $model: carModel,
            $price: carPrice
        });

        // Redirect to Read page
        return Response.redirect('/readcar');
    })

    // 4. Read Cars (List)
    .get('/readcar', () => {
        const rows = queries.getAll.all();
        return new Response(render('readcar.html', { rows }), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 5. Update Car (Placeholder as in reference)
    .get('/updatecar', () => {
        return new Response(render('updatecar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 6. Delete Car (Form)
    .get('/deletecar', () => {
        return new Response(render('deletecar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 7. Delete Car (Action)
    .post('/deletecarsave', ({ body }) => {
        const { carName } = body as any;
        
        // Delete by name (as per reference implementation)
        queries.deleteByName.run({ $name: carName });

        // Redirect
        return Response.redirect('/readcar');
    })

    // 8. Search Car (Placeholder)
    .get('/searchcar', () => {
        return new Response(render('searchcar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 9. Help
    .get('/help', () => {
        return "ini halaman Helps";
    })

    .listen(PORT);

console.log(`MonolithBun running at ${app.server?.hostname}:${app.server?.port}`);
