import { Elysia, t } from 'elysia';
import { Database } from 'bun:sqlite';
import { staticPlugin } from '@elysiajs/static';
import nunjucks from 'nunjucks';

/**
 * ==============================================================================
 * MONOLITH BUN - EDUCATIONAL CODE WALKTHROUGH
 * ==============================================================================
 * This application demonstrates a "Monolithic" architecture using the Bun stack.
 * In a monolith, the Frontend (HTML templates) and Backend (Database & Routing)
 * live in the same project and run on the same server.
 * 
 * Tech Stack:
 * - Runtime: Bun (Fast JavaScript runtime)
 * - Framework: Elysia (Http Server similar to Express/Flask)
 * - Database: Bun:SQLite (Built-in high-performance SQLite driver)
 * - Templates: Nunjucks (Renders dynamic HTML, similar to Jinja2 in Python)
 */

// --- 1. CONFIGURATION ---
const appType = 'Monolith Bun';
const PORT = 3001; // The port where our server will listen

/**
 * --- 2. DATABASE SETUP (Bun:SQLite) ---
 * Bun has a built-in SQLite driver that is faster than using external libraries
 * like 'sqlite3' or 'better-sqlite3'.
 */
const db = new Database('cars.db'); // Opens (or creates) the database file

// Initialize the Table
// We use 'IF NOT EXISTS' so this script can be run multiple times safely.
db.query(`
    CREATE TABLE IF NOT EXISTS TBCars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        carname TEXT,
        carbrand TEXT,
        carmodel TEXT,
        carprice TEXT
    )
`).run();

/**
 * PREPARED STATEMENTS
 * -------------------
 * We pre-compile our SQL queries for two main reasons:
 * 1. Security: Prevents SQL Injection attacks by treating inputs as data, not code.
 * 2. Performance: The query is parsed once and reused, which is much faster.
 * 
 * Syntax:
 * - $name, $brand, etc. are placeholders for variables we pass later.
 */
const queries = {
    // .all() -> Returns an array of all matching rows
    getAll: db.query('SELECT * FROM TBCars'),
    
    // .run() -> Executes the query but returns no result rows (good for INSERT/DELETE)
    insert: db.query('INSERT INTO TBCars (carname, carbrand, carmodel, carprice) VALUES ($name, $brand, $model, $price)'),
    
    deleteByName: db.query('DELETE FROM TBCars WHERE carname = $name'),
    
    // .get() -> Returns the first matching row
    getByName: db.query('SELECT * FROM TBCars WHERE carname = $name')
};

/**
 * --- 3. TEMPLATE ENGINE SETUP (Nunjucks) ---
 * Nunjucks allows us to inject variables (like database rows) into HTML files.
 */
nunjucks.configure('templates', { autoescape: true });

/**
 * Helper function to render HTML pages
 * 
 * @param template - The filename in the /templates folder (e.g., 'index.html')
 * @param data - An object containing variables to pass to the template
 */
const render = (template: string, data: object = {}) => {
    return nunjucks.render(template, { 
        appType, // Global variable available in all templates
        
        // Mocking Flask's 'url_for' function to keep templates compatible
        // This helps resolve named routes to their actual URL paths.
        url_for: (route: string) => {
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
        
        // Spread syntax (...) merges the specific 'data' for this page
        // into the variables passed to Nunjucks.
        ...data 
    });
};

/**
 * --- 4. ELYSIA APP (Server Definition) ---
 * Elysia uses "Method Chaining". We create an app and chain .get(), .post(),
 * and .use() to define behavior.
 */
const app = new Elysia()
    
    // Middleware: Logging every incoming request
    .onRequest(({ request }) => {
        console.log(`${request.method} ${request.url}`);
    })
    
    // Middleware: Global Error Handling
    .onError(({ error }) => {
        console.error("Server Error:", error);
    })

    // Middleware: Serve Static Files (CSS, JS, Images)
    // Files in the 'static' folder are accessible via /static/filename
    .use(staticPlugin({
        assets: 'static',
        prefix: '/static'
    }))
    
    // ================= ROUTES =================

    // 1. Home Page
    .get('/', () => {
        // Return HTML response with correct Content-Type header
        return new Response(render('index.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 2. Create Car - Show Form
    .get('/createcar', () => {
        return new Response(render('createcar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 3. Create Car - Handle Form Submission
    // We use .post() because forms send data via HTTP POST
    .post('/createcarsave', ({ body }) => {
        // 'body' contains the form data submitted by the user
        const { carName, carBrand, carModel, carPrice } = body as any;
        
        // Execute the prepared INSERT statement
        queries.insert.run({
            $name: carName,
            $brand: carBrand,
            $model: carModel,
            $price: carPrice
        });

        // Redirect the user back to the list page to see their new car
        return Response.redirect('/readcar');
    })

    // 4. Read Cars - List All
    .get('/readcar', () => {
        // Fetch all cars from DB
        const rows = queries.getAll.all();
        
        // Render the HTML and pass the 'rows' data to it
        return new Response(render('readcar.html', { rows }), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 5. Update Car (Placeholder Page)
    .get('/updatecar', () => {
        return new Response(render('updatecar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 6. Delete Car - Show Form
    .get('/deletecar', () => {
        return new Response(render('deletecar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 7. Delete Car - Handle Deletion
    .post('/deletecarsave', ({ body }) => {
        const { carName } = body as any;
        
        // Execute the prepared DELETE statement
        queries.deleteByName.run({ $name: carName });

        // Redirect back to list
        return Response.redirect('/readcar');
    })

    // 8. Search Car (Placeholder Page)
    .get('/searchcar', () => {
        return new Response(render('searchcar.html'), {
            headers: { 'Content-Type': 'text/html' }
        });
    })

    // 9. Help Page
    .get('/help', () => {
        return "ini halaman Helps";
    })

    // Start the server
    .listen(PORT);

console.log(`MonolithBun running at ${app.server?.hostname}:${app.server?.port}`);
