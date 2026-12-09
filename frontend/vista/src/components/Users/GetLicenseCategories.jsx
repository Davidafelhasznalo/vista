const GetLicenseCategories = async () => {
    try {
        const httpKapcsolat = await fetch('/api/licensecategories');
        if (httpKapcsolat.ok) {
            const kategoriak = await httpKapcsolat.json();
            return kategoriak;
        }
        else {
            console.log("Sikertelen lekérdezés");
        }
    } 
    catch (error) {
        console.log(error);
    }
}

export default GetLicenseCategories;