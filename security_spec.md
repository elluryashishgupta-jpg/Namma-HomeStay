# Security Specification - Namma HomeStay

## 1. Data Invariants
- A `Homestay` must have a valid `hostId` matching the authenticated user.
- A `Homestay` `price` and `name` cannot be empty.
- An `Inquiry` must target a valid `homestayId`.
- Only the `hostId` of a homestay can update its `menu` or details.
- User email must be verified for creating or updating homestays (as per rules).

## 2. The Dirty Dozen Payloads (Target: DENIED)

### Homestays
1. **Identity Spoofing**: Creating a homestay with `hostId` of another user.
2. **Anonymous Write**: Attempting to create a homestay without being signed in.
3. **Invalid ID**: Creating a homestay with a path ID containing special characters like `../junk`.
4. **Shadow Field Injection**: Adding an `isVerified: true` field when creating a homestay.
5. **Over-writing Permissions**: Non-owner trying to update the `menu` of a homestay.
6. **Resource Poisoning**: Sending a 1MB string for the `name` field.
7. **Negative Price**: Sending a price value that doesn't match the regex or size constraints (though currently string, we check size).
8. **Changing Immutable Fields**: Trying to change the `hostId` during an update.

### Inquiries
9. **Spam Inquiry**: Creating an inquiry without a `homestayId`.
10. **Huge Payload**: Sending a 500KB message for an inquiry.
11. **Unauthorized Read**: An unauthenticated user searching/listing all inquiries.
12. **Inquiry Hijack**: A user trying to read inquiries for a homestay they don't own.

## 3. Test Runner Concept (firestore.rules)
Verified via the Rule logic:
- `data.hostId == request.auth.uid`
- `isValidId(homestayId)`
- `affectedKeys().hasAny(...) && incoming().hostId == existing().hostId`
- `get(...).data.hostId == request.auth.uid` for inquiry reads.
