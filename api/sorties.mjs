export default async function handler(req, res) {
    const station = req.query.station;

    const base = "https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/";

    try {
        const relations = await fetch(
            base + "relations/records?where=zdcid=" + station + "&limit=100"
        ).then(r => r.json());

        const zones = [...new Set(
            relations.results.map(r => r.zdaid)
        )];

        const sorties = [];

        for (const zone of zones) {
            const acces = await fetch(
                base + "relations-acces/records?where=zdaid=" + zone + "&limit=100"
            ).then(r => r.json());

            for (const a of acces.results) {
                const details = await fetch(
                    base + "acces/records?where=accid=" + a.accid
                ).then(r => r.json());

                for (const sortie of details.results) {
                    if (sortie.accisexit === "true") {
                        sorties.push(sortie);
                    }
                }
            }
        }

        res.status(200).json(sorties);

    } catch (error) {
        res.status(500).json({ erreur: "Sorties indisponibles" });
    }
}