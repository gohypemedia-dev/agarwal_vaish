# Aggarwal Vaish Vikas Sangathan — Admin Dashboard & Backend Guide

This document provides a simple, section-by-section overview of the **Admin Dashboard**, explaining **what data is shown** in each section and **what actions/edits** the admin team can perform.

---

## 1. Members Section (`/admin/members`)

### What Data is Shown:
- **Membership Summary Counts:** Total **Patron (₹1,00,000)**, **Co-Patron (₹21,000)**, and **Active (₹100)** members.
- **Members Directory:** Member Name, Role/Title, Email, Phone Number, City/State, Membership Tier, and Status (`ACTIVE`, `INACTIVE`, `EXPIRED`).
- **Member Full History (on clicking any member):** Linked user account info, total amount contributed, verified donations list, event passes, and orders.
- **Membership Applications Tab:** New membership registration requests submitted from the website (with uploaded photo, personal details, Gotra, address, and payment status).

### What Admin Can Edit / Do:
- **Add New Member:** Manually add a new member with Name, Email, Phone, Tier, Role, City, and State.
- **Edit Member Details:** Update any member's Name, Email, Phone, Role/Title, City, State, and Status.
- **Upgrade / Downgrade Tier:** Directly change a member's plan between **Active**, **Co-Patron**, and **Patron** using the dropdown or quick upgrade/downgrade buttons.
- **Approve / Review Applications:** Verify incoming membership applications so their account and Digital ID Card become active.
- **Delete Member:** Permanently remove a member from the directory.
- **Search & Filter:** Search by name, email, phone, or city, and filter by Tier (`All`, `Patron`, `Co-Patron`, `Active`).

---

## 2. Initiatives Section (`/admin/initiatives`)

This section manages all 4 community service forms submitted by users on the website.

### A. Matrimonial
- **What Data is Shown:**
  - Profile ID (`MAT-YYYY-XXXX`), Candidate Name, Gender, Profile For (`Self`, `Son`, `Daughter`, etc.).
  - **2–3 Uploaded Photos** (with full-screen zoom preview).
  - **Astro & Horoscope Details:** Gotra, Mother's Gotra, Manglik Status, Marital Status, DOB, Age, Height, Native Place.
  - **Education & Career:** Highest Degree, Sector, Annual Income, Role/Company.
  - **Family Background:** Father's Name & Occupation, Mother's Details, Family Type, Siblings.
  - **Residence & Contact:** City, State, WhatsApp Phone, Alternate Phone/Email, and Partner Expectations.
- **What Admin Can Edit / Do:**
  - View the complete **Matrimony Biodata** card and click **Print Biodata** to print or save as PDF.
  - Contact directly via **WhatsApp**, **Call**, or **Email** buttons.
  - Change **Status** (`PENDING`, `VERIFIED`, `CONTACTED`, `ARCHIVED`).
  - Add & save **Coordinator Internal Notes** (e.g., matched families or remarks).
  - **Delete** any profile.

### B. Job Applications
- **What Data is Shown:**
  - Application ID (`JOB-YYYY-XXXX`), Candidate Name, City/State, Gotra.
  - **Uploaded Resume / CV** (PDF/DOCX file or link).
  - **Qualifications & Experience:** Highest Degree, Stream, Key Skills, Years of Experience, Current Company, Designation, Expected CTC, Preferred Job Type & Cities, and Candidate Bio.
- **What Admin Can Edit / Do:**
  - **Open / Download Resume** in one click.
  - Contact candidate via **WhatsApp**, **Call**, or **Email**.
  - Update **Status** (`PENDING`, `SHORTLISTED`, `CONTACTED`, `PLACED`, `REJECTED`).
  - Add & save **Coordinator Notes**.
  - **Delete** any job application.

### C. Business Exchange
- **What Data is Shown:**
  - Listing ID (`BIZ-YYYY-XXXX`), Business/Firm Name, Owner Name, Category, Industry, Year Established, Annual Turnover, GSTIN, Office/Factory Address, Website, City/State, and Contact info.
  - **Trade Details:** Business Description, Products/Services Offered, and Collaboration Requirements (what dealers/partners/suppliers they are looking for).
- **What Admin Can Edit / Do:**
  - Contact business owner via **WhatsApp**, **Call**, **Email**, or visit their **Website**.
  - Update **Status** (`PENDING`, `VERIFIED`, `ACTIVE`, `ARCHIVED`).
  - Add & save **Coordinator Notes**.
  - **Delete** any business listing.

### D. Blood Donation
- **What Data is Shown:**
  - Donor ID (`BLD-YYYY-XXXX`), **Blood Group** (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), Donor Name, Gender, Age, DOB, Gotra.
  - **Location & Contact:** City, State, Area/Address, WhatsApp Number, Alternate Phone, Email.
  - **Availability & Health:** Availability Status (`Available Anytime`, `Emergency Cases Only`, `Temporarily Unavailable`), Last Donated Date, Emergency Consent, and Medical Notes.
- **What Admin Can Edit / Do:**
  - Search donors by **Blood Group** (e.g., `O+`) or **City** during emergencies.
  - Contact donor immediately via **WhatsApp**, **Call**, or **Email**.
  - Update **Status** (`PENDING`, `VERIFIED`, `ACTIVE`, `ARCHIVED`) and save **Coordinator Notes**.
  - **Delete** any donor record.

---

## 3. Events Section (`/admin/events`)

### What Data is Shown:
- List of all Sangathan events with Event Date, Publish Status (`Published` or `Draft`), Title (English & Hindi), Location, Time, and Summary.

### What Admin Can Edit / Do:
- **Add New Event:** Create an event with Title (English & Hindi), Summary, Full Description, Start & End Date, Time, Location, Address, Google Maps Link, Contact Phone, Event Image, and Custom Contribution Amounts.
- **Edit Event:** Update any detail of an existing event.
- **Publish / Unpublish Toggle:** Switch an event between **Published** (visible on website) and **Draft** (hidden from website) with one click.
- **Delete Event:** Permanently remove an event.
- **Search & Filter:** Filter by `All`, `Published`, or `Draft`, and search by title or location.

---

## 4. Gallery Section (`/admin/gallery`)

### What Data is Shown:
- Media items organized into 4 tabs:
  1. **Photos**
  2. **Videos**
  3. **Press Releases**
  4. **News & Circulars**
- Each card shows its Display Order (`#1`, `#2`, etc.), Thumbnail preview, Title, Event tag, and Active status.

### What Admin Can Edit / Do:
- **Add New Media:** Upload images directly or add video/media links with Title (English & Hindi), Event Name, Date, and Section.
- **Edit Media Details:** Update title, event tag, date, image focal point, aspect ratio, or toggle Active/Hidden status.
- **Reorder Display Order:** Move photos/videos/circulars up or down to control which items appear first on the website.
- **Delete Media:** Remove any photo, video, press release, or circular.

---

## 5. Donations Section (`/admin/donations`)

### What Data is Shown:
- **Summary Cards:** Total Donations, Verified Donations, Pending Verification count, and Verified Donors count.
- **Donations Table:** Donation ID (`DON-YYYYMMDD-XXXXX`), Donor Name & Email, Purpose (`General Donation`, `Membership`, or `Event`), Amount (`₹`), Status (`Pending verification`, `Verified`, `Rejected`, `Awaiting payment`, `Cancelled`), and Date/Time.
- **Bank Payment Alerts Panel:** Automatic alerts fetched from the organization's bank credit emails.

### What Admin Can Edit / Do:
- **Check Bank Emails Now:** Sync recent bank credit emails to automatically match incoming UPI payments with pending donations.
- **Verify or Reject Donation:** Open any pending donation (`/admin/donations/[id]`) to view the user's submitted **12-digit UTR number** and **payment screenshot**, then click **Verify** or **Reject**.
- **Manual Alert Match:** Link an unmatched bank credit alert directly to a pending donation.
- **Resend Confirmation Email:** Re-send the confirmation email and PDF certificate/pass to the donor.
- **Search & Filter:** Filter by status or search by Donation ID, Donor Name, Email, or UTR number.
