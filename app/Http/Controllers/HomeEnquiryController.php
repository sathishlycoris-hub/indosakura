<?php

namespace App\Http\Controllers;

use App\Mail\ContactAdminMail;
use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

/**
 * Enquiry form of the "Let's build together" section on the home page.
 * Saved into the same `contacts` table so it appears in Admin → Contacts.
 */
class HomeEnquiryController extends Controller
{
    public function store(Request $request)
    {
        // Honeypot — bots fill the hidden field; pretend success
        if (filled($request->input('website'))) {
            return redirect()->route('contact.thank_you');
        }

        $data = $request->validate([
            'name'         => 'required|string|max:255',
            'email'        => 'required|email|max:255',
            'company'      => 'required|string|max:255',
            'service'      => 'nullable|string|max:255',
            'requirements' => 'required|string|max:5000',
        ]);

        $message = trim(
            ($data['service'] ? "Service of interest: {$data['service']}\n\n" : '')
            . $data['requirements']
        );

        $contact = Contact::create([
            'name_en'         => $data['name'],
            'email'           => $data['email'],
            'company_name'    => $data['company'],
            'telephone'       => '',
            'address'         => '',
            'product_service' => $message,
            'language'        => app()->getLocale(),
        ]);

        try {
            Mail::to('sales@mail.indosakura.com')->send(new ContactAdminMail($contact));
        } catch (\Throwable $e) {
            report($e); // enquiry is saved; don't fail the visitor on SMTP issues
        }

        return redirect()->route('contact.thank_you');
    }
}
