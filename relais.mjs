import http from "node:http";

const PORT = 3000;
const API_KEY = process.env.PRIM_KEY;

const URL_API = "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/line_reports/lines/line%3AIDFM%3AC01382/line_reports?count=100";

const server = http.createServer(async (req, res) => {

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json; charset=utf-8");

    try {
        const response = await fetch(URL_API, {
            headers: {
                apikey: API_KEY
            }
        });

        if (!response.ok) {
            throw new Error(`Erreur API : ${response.status}`);
        }

        const data = await response.json();

        res.writeHead(200);
        res.end(JSON.stringify(data));

    } catch (error) {

        console.error(error.message);

        res.writeHead(500);
        res.end(JSON.stringify({
            erreur: error.message
        }));
    }
});

server.listen(PORT, "localhost", () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
