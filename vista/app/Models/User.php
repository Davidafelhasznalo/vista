<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Facades\DB;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens;

    // A saját tábla- és oszlopneveink
    protected $table = 'dolgozo';
    protected $primaryKey = 'dolgozo_id';
    public $timestamps = false;

    // Az admin jog azonosítója a jog táblában (ellenőrizd az adatbázisban!)
    const ADMIN_JOG_ID = 3;

    protected $fillable = [
        'jog_id',
        'vez_eng_id',
        'jelszo',
        'telszam',
        'email',
        'ker_nev',
        'vez_nev',
    ];

    // Az itt megjelolt mezok nem fognak bekerulni a valasz json-be 
    protected $hidden = [
        'jelszo',
    ];

    protected function casts(): array
    {
        return [
            'jelszo' => 'hashed',
        ];
    }

    // Megadjuk, hogy az adatbazisban melyik mezo tarolja a jelszavakat
    public function getAuthPasswordName(): string
    {
        return 'jelszo';
    }

    public function getAuthPassword(): string
    {
        return $this->jelszo;
    }

    // Igaz, ha a bejelentkezett dolgozó admin
    public function isAdmin(): bool
    {
        return (int) $this->jog_id === self::ADMIN_JOG_ID;
    }

    // REGISZTRACIO - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function regisztracio(int $jog_id, int $vez_eng_id, string $jelszo, string $telszam, string $email, string $ker_nev, string $vez_nev)
    {
        return DB::table('dolgozo')->insert([
            'jog_id' => $jog_id,
            'vez_eng_id' => $vez_eng_id,
            'jelszo' => password_hash($jelszo, PASSWORD_BCRYPT),
            'telszam' => $telszam,
            'email' => $email,
            'ker_nev' => $ker_nev,
            'vez_nev' => $vez_nev
        ]);
    }

    // SZEREPKOROK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function szerepkorok()
    {
        return DB::table('jog')->select('*')->get();
    }

    // JARMUVEK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function jarmuvek()
    {
        return DB::table('jarmu')->where('aktiv', '=', true)->get();
    }

    // FUVAROK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function fuvarok()
    {
        return DB::table('fuvar')->select('*')->get();
    }

    // SZERVEIZEK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function szervizek()
    {
        return DB::table('szerviz')->select('*')->get();
    }

    // DOLGOZOK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function dolgozok()
    {
        return DB::table('dolgozo')->select('dolgozo_id', 'jog_id', 'vez_eng_id', 'telszam', 'email', 'ker_nev', 'vez_nev', 'aktiv')->get(); // mar nem adja vissza a jelszo hash-t
    }

    // FELHASZNALOTORLES - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function dolgozotorles(int $dolgozoId)
    {
        return DB::table('dolgozo')->where('dolgozo_id', '=', $dolgozoId)->update([
            'aktiv' => false
        ]);
    }

    // FELHASZNALO / DOLGOZO ADATAI - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function dolgozo(int $dolgozoId)
    {
        return DB::table('dolgozo')
            ->leftJoin('jogositvany', 'dolgozo.vez_eng_id', '=', 'jogositvany.vez_eng_id')
            ->leftJoin('jogkat', 'jogositvany.kat_id', '=', 'jogkat.kat_id')
            ->where('dolgozo.dolgozo_id', '=', $dolgozoId)
            ->where('dolgozo.aktiv', '=', true)
            ->select('dolgozo.dolgozo_id', 'dolgozo.jog_id', 'dolgozo.vez_eng_id', 'dolgozo.telszam', 'dolgozo.email', 'dolgozo.ker_nev', 'dolgozo.vez_nev', 'dolgozo.aktiv', 'jogositvany.kat_id', 'jogositvany.lejar_datum', 'jogkat.kategoria', 'jogkat.megnevezes')
            ->first();
    }

    // JOGKAT - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function jogkat()
    {
        return DB::table('jogkat')->select('*')->get();
    }

    // EMAIL FOGLALT - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function emailFoglalt(string $email, int $dolgozoId)
    {
        return DB::table('dolgozo')->where('email', '=', $email)->where('dolgozo_id', '!=', $dolgozoId)->exists();
    }

    // DOLGOZO MODOSITAS - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function dolgozomodositas(int $dolgozoId, int $jog_id, string $telszam, string $email, string $ker_nev, string $vez_nev, ?array $ujJogositvany)
    {
        $adatok = [
            'jog_id' => $jog_id,
            'telszam' => $telszam,
            'email' => $email,
            'ker_nev' => $ker_nev,
            'vez_nev' => $vez_nev
        ];
        if (!empty($ujJogositvany)) {
            $adatok['vez_eng_id'] = DB::table('jogositvany')->insertGetId([
                'kat_id' => $ujJogositvany['kat_id'],
                'lejar_datum' => $ujJogositvany['lejar_datum']
            ], 'vez_eng_id');
        }
        return DB::table('dolgozo')->where('dolgozo_id', '=', $dolgozoId)->update($adatok);
    }


    // JARMUTORLES - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function jarmutorles(int $jarmuId)
    {
        return DB::table('jarmu')->where('jarmu_id', '=', $jarmuId)->update([
            'aktiv' => false
        ]);
    }

    // JARMU - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function jarmu(int $jarmuId)
    {
        return DB::table('jarmu')->where('jarmu_id', '=', $jarmuId)->first();
    }

    // JARMU MODOSITAS - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function jarmuAdatModositas(int $jarmuId, array $jarmuAdatok) {
        return DB::table('jarmu')->where('jarmu_id', '=', $jarmuId)->update($jarmuAdatok);
    }

    // KATEGORIAK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function jarmukategoriak() {
        return DB::table('jarmukat')->select('*')->get();
    }

    // PARKOLO HELYEK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function parkoloHelyek() {
        return DB::table('parkhely')->select('*')->get();
    }

    // PARKOLOK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function parkolok() {
        return DB::table('parkolo')->select('*')->get();
    }

    // PARKOLO KATEGORIAK - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function parkoloKategoriak() {
        return DB::table('helykat')->select('*')->get();
    }

    // JARMU HOZZAADASA - meg ki kell szervezni kulon fajlba (most csak proba van)
    public static function jarmuHozzaadas(array $kapottAdatok) {
        return DB::table('jarmu')->insert($kapottAdatok);
    }
}
