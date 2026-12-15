const GetParkingCategories = async () => {
    try {
        const httpKapcsolat = await fetch('/api/parking-categories');
        if (httpKapcsolat.ok) {
            const kategoriak = await httpKapcsolat.json();
            return kategoriak;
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

export default GetParkingCategories;
