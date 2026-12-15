const GetParkingLots = async () => {
    try {
        const httpKapcsolat = await fetch('/api/parking-lots');
        if (httpKapcsolat.ok) {
            const parkolok = await httpKapcsolat.json();
            return parkolok;
        }
        else {
            return [];
        }
    }
    catch (error) {
        console.log(error);
        return [];
    }
}

export default GetParkingLots;
