<?php
namespace App\Http\Controllers;

use App\Mail\ContactAdminMail;
use App\Mail\ContactUserMail;
use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $isPopup = $request->input('source') === 'popup';

        // Honeypot (popup): bots fill hidden field -> silently pretend success
        if ($isPopup && filled($request->input('website'))) {
            return redirect()->route('contact.thank_you');
        }

        // Step 1: Verify reCAPTCHA (full contact page only; popup has no widget)
        if (!$isPopup) {
            $recaptcha = Http::asForm()->post(
                'https://www.google.com/recaptcha/api/siteverify',
                [
                    'secret'   => config('services.recaptcha.secret_key'),
                    'response' => $request->input('recaptcha'),
                    'remoteip' => $request->ip(),
                ]
            );

            if (!data_get($recaptcha->json(), 'success')) {
                return back()->withErrors(['recaptcha' => 'reCAPTCHA verification failed.']);
            }
        }

        // Step 2: Validate
        $data = $request->validate([
            'name_en'        => 'required|string|max:255',
            'email'          => 'required|email|max:255',
            'telephone'      => 'required|string|max:30',
            'address'        => 'nullable|string|max:255',
            'productService' => 'required|string|max:5000',
        ]);

        // Step 3: Save to DB
        $contact = Contact::create([
            'name_en'         => $data['name_en'],
            'email'           => $data['email'],
            'telephone'       => $data['telephone'],
            'address'         => $data['address'] ?? '',
            'product_service' => $data['productService'],
        ]);

        // Step 4: Send emails
        try {
            Mail::to('sales@mail.indosakura.com')->send(new ContactAdminMail($contact));
            Mail::to($contact->email)->send(new ContactUserMail($contact));
        } catch (\Throwable $e) {
            // Enquiry is already saved; don't fail the visitor because of SMTP issues
            report($e);
        }

        return redirect()->route('contact.thank_you');
    }
}