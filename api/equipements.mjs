export default async function handler(req, res) {
    const station = req.query.station;

    try {
        const response = await fetch(
            "https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/etat-des-ascenseurs/records?where=zdcid%3D" + encodeURIComponent(station) + "&limit=100",
            {
                headers: {
                    Authorization: "Apikey " + process.env.PRIM_DATA_KEY
                }
            }
        );

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        res.status(200).json(data.results);

    } catch (error) {
        res.status(500).json({
            erreur: "Équipements indisponibles"
        });
    }
}