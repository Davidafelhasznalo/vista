const GetCategories = async () => {
    try {
        const httpKapcsolat = await fetch('/api/vehiclecategories');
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

export default GetCategories;
