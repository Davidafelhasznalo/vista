<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;

use function Termwind\parse;

class AuthController extends Controller
{
    // BEJELENKEZES
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->getAuthPassword())) {
            return response()->json(['message' => 'Hibás email cím vagy jelszó.'], 401);
        }

        if (! $user->aktiv) {
            return response()->json(['message' => 'Ez a fiók inaktív, a bejelentkezés nem engedélyezett.'], 403);
        }

        $token = $user->createToken('react-app')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'is_admin' => $user->isAdmin(),
            'token' => $token,
        ]);
    }

    // FELHASZNALO ADATAI
    public function me(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }


    // KIJELENTEZES
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sikeres kijelentkezés.',
        ]);
    }

    public function passwordGenerator()
    {
        return Str::password(12, true, true, true);
    }

    public function sendEmail(string $cimzett, string $tartalom)
    {
        Mail::raw($tartalom, function ($tartalom) use ($cimzett) {
            $tartalom->to($cimzett)->subject('Generált jelszó a későbbi bejelentkezéshez');
        });
    }

    // REGISZTRACIO - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function registration(Request $request)
    {
        $jog_id = $request->json('jog_id');
        $vez_eng_id = $request->json('vez_eng_id');
        $jelszo = $this->passwordGenerator();
        $telszam = $request->json('telszam');
        $email = $request->json('email');
        $ker_nev = $request->json('ker_nev');
        $vez_nev = $request->json('vez_nev');
        $this->sendEmail($email, $jelszo);

        if (empty($jog_id) || empty($vez_eng_id) || empty($jelszo) || empty($telszam) || empty($email) || empty($ker_nev) || empty($vez_nev)) {
            return response()->json(['valasz' => 'Hiányos adatok!'], 404, [], JSON_UNESCAPED_UNICODE);
        }

        User::regisztracio($jog_id, $vez_eng_id, $jelszo, $telszam, $email, $ker_nev, $vez_nev);
        return response()->json(['valasz' => 'Dolgozó sikeresen hozzáadva a nyilvántartáshoz!'], 200, [], JSON_UNESCAPED_UNICODE);
    }

    // SZEREPKOROK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function allroles()
    {
        $szerepkorok = User::szerepkorok();
        return response()->json($szerepkorok, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // JARMUVEK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function vehicles()
    {
        $jarmuvek = User::jarmuvek();
        return response()->json($jarmuvek, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // FUVAROK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function trips()
    {
        $fuvarok = User::fuvarok();
        return response()->json($fuvarok, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // SZERVEIZEK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function services()
    {
        $szervizek = User::szervizek();
        return response()->json($szervizek, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // DOLGOZOK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function users()
    {
        $dolgozok = User::dolgozok();
        return response()->json($dolgozok, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // DOLGOZO ADATAI - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function employee(Request $request)
    {
        $dolgozoId = $request->query('userId');
        if (empty($dolgozoId)) {
            return response()->json(['hiba' => 'Hiányzó ID'], 400, [], JSON_UNESCAPED_UNICODE);
        }
        $dolgozo = User::dolgozo((int) $dolgozoId);
        if (! $dolgozo) {
            return response()->json(['hiba' => 'A felhasználó nem található.'], 404, [], JSON_UNESCAPED_UNICODE);
        }
        return response()->json($dolgozo, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // JOGOSITVANY KATEGORIAK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function licensecategories()
    {
        $kategoriak = User::jogkat();
        return response()->json($kategoriak, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // DOLGOZO MODOSITAS - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function modifyuser(Request $request)
    {
        $dolgozoId = $request->json('dolgozo_id');
        $jog_id = $request->json('jog_id');
        $telszam = $request->json('telszam');
        $email = $request->json('email');
        $ker_nev = $request->json('ker_nev');
        $vez_nev = $request->json('vez_nev');
        $ujJogositvany = $request->json('uj_jogositvany');

        if (empty($dolgozoId) || empty($jog_id) || empty($telszam) || empty($email) || empty($ker_nev) || empty($vez_nev)) {
            return response()->json(['valasz' => 'Hiányos adatok!'], 400, [], JSON_UNESCAPED_UNICODE);
        }
        if (!empty($ujJogositvany) && (empty($ujJogositvany['kat_id']) || empty($ujJogositvany['lejar_datum']))) {
            return response()->json(['valasz' => 'Hiányos jogosítvány adatok!'], 400, [], JSON_UNESCAPED_UNICODE);
        }
        if (User::emailFoglalt($email, $dolgozoId)) {
            return response()->json(['valasz' => 'Ez az e-mail cím már foglalt!'], 400, [], JSON_UNESCAPED_UNICODE);
        }

        User::dolgozomodositas($dolgozoId, $jog_id, $telszam, $email, $ker_nev, $vez_nev, $ujJogositvany);
        return response()->json(['valasz' => 'Dolgozó adatai sikeresen módosítva!'], 200, [], JSON_UNESCAPED_UNICODE);
    }

    // FELHASZNALOTORLES - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function deleteuser(Request $request)
    {
        $dolgozoId = $request->json('dolgozoId');
        if (empty($dolgozoId)) {
            return response()->json(['valasz' => 'Hiba történt a törlés során!'], 404, [], JSON_UNESCAPED_UNICODE);
        }

        $sikeresVoltE = User::dolgozotorles($dolgozoId);
        return response()->json($sikeresVoltE, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // JARMUTORLES - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function deletevehicle(Request $request)
    {
        $jarmuId = $request->json('jarmuId');
        if (empty($jarmuId)) {
            return response()->json(['valasz' => 'Hiba történt a törlés során!'], 404, [], JSON_UNESCAPED_UNICODE);
        }

        $sikeresVoltE = User::jarmutorles($jarmuId);
        return response()->json($sikeresVoltE, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // JARMU - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function vehicle(Request $request)
    {
        $jarmuId = $request->query('vehicleId');
        if (empty($jarmuId)) {
            return response()->json(['hiba' => 'Hiányzó ID'], 400);
        }
        $jarmu = User::jarmu((int) $jarmuId);
        return response()->json($jarmu, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // JARMU MODOSITAS - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function modifyvehicle(Request $request) {
        $jarmuAdatok = $request->json()->all();
        $jarmuId = $jarmuAdatok['jarmu_id'];
        unset($jarmuAdatok['jarmu_id']);
        $sikeresseg = User::jarmuAdatModositas($jarmuId, $jarmuAdatok);
        return response()->json(['valasz'=> $sikeresseg]);
    }

    // KATEGORIAK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function vehiclecategories() {
        $kategoriak = User::jarmukategoriak();
        return response()->json($kategoriak, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // PARKOLO HELYEK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function parkingspots() {
        $parkolasiHelyek = User::parkoloHelyek();
        return response()->json($parkolasiHelyek, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // PARKOLOK- meg ki kell szervezni kulon fajlba (most csak proba van)
    public function parkinglots() {
        $parkolasiLokalak = User::parkolok();
        return response()->json($parkolasiLokalak, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // PARKOLO KATEGORIAK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function parkingcategories() {
        $kategoriak = User::parkoloKategoriak();
        return response()->json($kategoriak, 200, [], JSON_UNESCAPED_UNICODE);
    }

    // JARMU HOZZAADASA - meg ki kell szervezni kulon fajlba (most csak proba van)
    public function addvehicle(Request $request) {
        $kapottAdatok = request()->json()->all();
        $sikeresHozzaadas = User::jarmuHozzaadas($kapottAdatok);
        return response()->json($sikeresHozzaadas, 200, [], JSON_UNESCAPED_UNICODE);
    }
}
