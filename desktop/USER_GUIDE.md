# Urban Style by Mila POS — User Guide

*Internal operating guide · December 2026*

## Quick start
1. Sign in using the correct account type (Administrator or Staff) and the credentials issued for your account.
2. Open **Register** to make a sale. Use **Dashboard** for a quick view of catalogue and stock health.
3. Search for a product, choose an available colour and size, then add it to the bag.
4. Review the bag, select a customer when appropriate, check the total and take payment.
5. Record the sale only after payment has been received or Paystack confirms it. Print the receipt.

The desktop interface runs locally, but it still needs internet access to reach the shared business database and image service. It is not an offline sales system.

## New Staff: first-day checklist
1. Sign in using the Staff account and credentials created by the administrator. Never use another person's account.
2. If prompted, complete the forced password change. Re-enter the temporary password and set a different password with at least 12 characters.
3. Learn the Register: search for a product, choose the exact colour and size, confirm the price and add it to the bag.
4. Review quantities, customer selection and total with the customer before checkout.
5. Receive cash, confirm M-Pesa externally, or take card payment on the terminal before selecting the recorded payment method. These choices do not collect money.
6. Wait for the POS to confirm the sale, then print the receipt. Do not retry an uncertain checkout until Sales history has been checked.
7. Use Sales to review your own sales from today. Use Customers to search existing customer records.
8. Create and submit a procurement draft only when your manager asks you to raise a stock request. Staff cannot approve orders or receive stock.
9. Sign out when your shift ends.

Staff can use the Register, view catalogue stock, search/view customers and view their own sales today. Ask an administrator for new products, price changes, stock adjustments, supplier changes, procurement approval/receiving, staff account changes, business profile edits and reports. Do not borrow an administrator login.

## New Administrator: first-time setup checklist
1. Secure the administrator account and complete the forced password change if prompted.
2. Confirm Business Profile: business name, currency, address, phone, KRA PIN and receipt footer. Upload the approved logo and save the profile.
3. Create the categories and collections used by the boutique.
4. Add product styles, then create each sellable colour/size variant with a unique SKU and correct price. Upload clear product photos.
5. Verify opening stock per variant and record any correction through Inventory with a note.
6. Add suppliers before creating purchase drafts. Review submitted drafts, approve/reject with reasons, and receive only goods physically delivered.
7. Create a unique account for each staff member and share any temporary password privately. The current Staff screen creates Staff accounts only; it does not support role assignment.
8. Check the printer, receipt logo and paper size (58 mm, 80 mm or A4). Brief staff on register, payment and receipt steps.

Daily administrator checks include low stock and movements, submitted purchase drafts, void requests, staff account status, and sales/inventory/staff reports. Remember: sales revenue is not profit, and a void is not a cash refund.

## Accounts and first sign-in
- Select Administrator or Staff on the sign-in page.
- When using a temporary password, sign in and complete the forced password-change step.
- Choose a new password of at least 12 characters. Do not use the username or temporary password.
- Temporary passwords generated for staff are shown once. Share them privately, never in a group chat.
- Sign out when you finish using the till.

## Register
1. Search styles by name or filter by category and collection.
2. Select an available colour and size on the product card.
3. Check the displayed variant price and choose **Add to bag**.
4. Review each line in the bag. Adjust quantity or remove a line as needed. The app will not allow quantities above available stock.
5. Select a saved customer if the sale should be linked to a customer; otherwise it remains a Walk-in sale.
6. Open checkout to review the sale. Refresh stock if the bag has changed or stock is stale.

## Checkout and payments
Review the customer, products, variants, quantities, discounts and total before confirming.

**Regular payment recording**
- **Cash:** count and receive the cash first, then select Cash and confirm.
- **M-Pesa:** confirm payment on the phone or till first, then select M-Pesa and confirm. This option does not send an STK push.
- **Card:** take payment on the card terminal first, then select Card and confirm. This option does not process the card payment.

Selecting Cash, M-Pesa or Card records the payment method; it does not collect the money.

**Paystack online payment**
1. Enter the customer's email and create a payment link.
2. The customer completes payment on Paystack's page.
3. Keep checkout open while the system checks the payment.
4. The backend records the sale after payment confirmation and clears the bag.

Do not take payment again if the system says payment was received but needs review. Keep the payment reference and ask an administrator to check it.

If the checkout result is uncertain, do not immediately retry. Check Sales history or ask an administrator to verify whether the sale was recorded.

## Receipts
- Print the customer copy after the sale is recorded. Use the shop copy when it is available and required.
- Choose A4 or Small receipt. For thermal paper, choose 58 mm or 80 mm.
- The desktop app sends the selected paper dimensions to Windows: A4 uses A4 paper, while Small receipt uses the selected 58 mm or 80 mm roll width with a receipt-length page.
- The suggested PDF filename includes the receipt number and whether it is the customer or shop copy.
- Confirm that the Aclas driver has the matching 58 mm or 80 mm roll configured. The print dialog still lets you choose the printer and review its settings.
- The print preference is stored in the current browser/user profile.
- The uploaded business logo, contact information, KRA PIN and receipt footer come from the saved Business Profile. A digital receipt QR appears when a digital receipt link is available.

## Products and catalogue (Administrator)
- Create a product style with name, category, optional description and tax classification.
- Add sellable variants with colour, size, SKU and price. Use suggested values or add a new colour/size.
- Upload product images from the product detail.
- Create categories and collections as needed; collections make it easier to filter products at the register.
- Update product details, variant prices and active status.
- Use **Find Duplicate Products** before recreating products that may already exist, including inactive products.
- **Hide from selling (keep history)** removes the product from the active catalogue while retaining business history.
- Permanent deletion is irreversible and subject to a dependency preview. Read blockers, set stock to zero where required, type the exact product name and enter a reason. If unsure, keep the history instead.

## Sales history
- Search by receipt number, customer name, phone, product description or item code. Filter by sale status and payment method. Administrators can also filter by date range and cashier.
- Staff can view only their own sales for today. Administrators have wider access.
- Administrators can export the active results to CSV or prepare an A4 sales report and use the Windows print dialog to print or save it as PDF.
- Open **Details** to review the original receipt, item details and any product image captured at checkout. Older sales may not have an image snapshot.
- Record a return by choosing its reason, quantities and each item's condition. Sellable items are returned to stock; damaged items are not.
- Record a refund amount and method against a return. This records what was refunded but does not transfer money to the customer.
- Administrators can confirm an externally processed refund using its payment reference and review the sale audit history.
- An administrator can void an eligible completed sale by entering a reason. A sale with returns or refunds cannot be voided.

**Keep these actions distinct.** A return records items coming back. A refund record documents money handled outside the POS; it does not send money. Voiding reverses the sale and restores stock, but it does not issue or record a cash refund.

## Inventory
- Stock is tracked by sellable variant (colour and size).
- Stock Overview shows quantities, SKU, reorder alert and status.
- Low-stock variants are returned by the backend rule.
- Administrators can add stock by selecting the exact variant, entering the quantity and writing a note. Each adjustment appears in stock movement history.
- Use Procurement to receive an approved purchase order. Do not record the same delivery again as a manual restock.
- Staff can review catalogue quantities but cannot use administrator stock-adjustment tools.

## Customers
- Search customers by name or phone and open **Details**.
- Administrators can create and edit profiles and view customer purchase history.
- Staff can search and view customer details, then select the customer during checkout.
- Check phone numbers and search for an existing profile before creating a new one.

## Procurement and suppliers
- Administrators create supplier records and maintain supplier activation.
- Create a draft using a supplier, product variant, quantity and unit cost.
- Open the order to review its reference, line, quantities and total. Draft lines can be edited while the order remains editable.
- Submit the draft. Administrators approve or reject submitted orders; rejection and cancellation require a reason.
- Only approved orders can be received. Use **Receive outstanding** when goods physically arrive and verify the quantities first.
- Review the order event history and receipt records after each action.

The current create-draft form supports one variant line per order. Create separate drafts for separate variants. Staff can create and submit drafts; supplier management, approval, cancellation and receiving are administrator-controlled.

## Staff accounts (Administrator)
- Create a staff account using a unique username and display name.
- Provide an initial password or use the temporary-password flow.
- Update display names, suspend or activate accounts, and reset passwords.
- Share temporary passwords privately; they are shown once.
- The current Staff screen does not support role assignment. New accounts receive the Staff role provided by the service.

## Reports (Administrator)
- Select optional From and To dates, then choose **Apply period**. Choose **Reset** to return to the default period.
- Review transactions, gross sales, refunds and net sales.
- Use Sales by Period, Best-selling Variants, Inventory Health and Staff Activity for more detail.
- The report does not calculate profit: the backend displays why profit is unavailable because product cost data is not yet sufficient for a reliable calculation. Do not treat sales revenue as profit.

## Settings
**Business Profile:** administrators can update the business name, logo, brand colours, currency, address, phone, KRA PIN and receipt footer. Upload the logo and save the profile to apply it to receipts.

**Appearance:** choose an accent preset for the current browser or reset to Antique Gold. Appearance preferences are stored locally in the browser and do not change the shared business profile.

Staff can view business profile settings but cannot save profile changes.

## Troubleshooting
- **Catalogue or stock not loading:** check internet access, use Refresh, then close and reopen the desktop POS if needed. Contact the administrator if it persists.
- **Variant cannot be added:** choose an available colour and size; refresh stock and check the variant is active.
- **Sale result uncertain:** do not repeat checkout. Check Sales history or ask an administrator to verify the transaction.
- **Paystack payment needs review:** do not take payment again. Keep the reference and ask an administrator to investigate.
- **Receipt width is wrong:** select A4 or the correct thermal width (58 mm or 80 mm), then make sure the Aclas driver has that roll width configured in Windows. A custom roll size that is missing from the driver cannot be selected by the POS.
- **Image upload fails:** check the file type and configured size limit, then ask an administrator to check upload-service configuration if it continues.
- **Management action is blocked:** the action may be administrator-only. Ask the administrator instead of using another person's login.
- **Desktop cannot connect:** the app needs internet access to reach the shared database and image service. Check the network and contact the administrator if startup still fails.

## Current limitations
- Refund records are documentation only. The POS does not transfer money to customers; an external refund must be processed separately and confirmed with its reference.
- Procurement draft creation supports one variant line per order.
- Staff roles cannot be assigned or changed from the Staff screen.
- Profit is not available until cost data is captured consistently.
- The desktop shell runs locally but business data still requires internet access.

When an action is not visible in the POS, do not assume that it has happened in the background. Ask the administrator to confirm the supported process.
