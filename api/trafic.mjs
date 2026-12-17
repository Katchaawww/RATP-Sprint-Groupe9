export default async function handler(req, res) {
    const url = "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/line_reports/lines/line%3AIDFM%3AC01382/line_reports?count=100";

    try {
        const response = await fetch(url, {
            headers: {
                apikey: process.env.PRIM_KEY
            }
        });

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({
            erreur: "Impossible de récupérer les données"
        });
    }
}