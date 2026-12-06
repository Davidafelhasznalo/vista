const CalculateState = (jarmu, fuvarok, szervizek, dolgozok) => {
    const jarmuFuvarjai = fuvarok.filter(fuv => fuv.jarmu_id == jarmu.jarmu_id);
    const jarmuSzervizei = szervizek.filter(szer => szer.jarmu_id == jarmu.jarmu_id);
    const statuszVissza = ["Szabad", "---"];

    const aktDatum = new Date();
    aktDatum.setHours(0, 0, 0, 0);

    for (const szerviz of jarmuSzervizei) {
        const kezdDatum = new Date(szerviz.jav_kezd_datum);
        const befDatum = new Date(szerviz.jav_bef_datum);
        if (kezdDatum < aktDatum && befDatum > aktDatum) {
            statuszVissza[0] = "Szervízben";
            return statuszVissza;
        }
    }

    for (const fuvar of jarmuFuvarjai) {
        const indDatum = new Date(fuvar.indulas_datum);
        const erkDatum = new Date(fuvar.erkezes_datum);
        if (indDatum <= aktDatum && erkDatum >= aktDatum) {
            statuszVissza[0] = "Használatban";
            const aktHasznalo = dolgozok.find(dolg => dolg.dolgozo_id == fuvar.dolgozo_id);
            statuszVissza[1] = aktHasznalo ? `${aktHasznalo.vez_nev} ${aktHasznalo.ker_nev}` : "Ismeretlen felhasználó!";
            return statuszVissza;
        }
    }

    return statuszVissza;
};

export default CalculateState;
