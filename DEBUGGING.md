
# Debugging Student Add, Delete and Edit Operations

## 1. Issue Observed

While testing the Student Management System, I added two different students and inspected their POST requests using the browser's Network tab.

I observed that JSONPlaceholder returned the same ID (11) for both POST requests. This happened because JSONPlaceholder is a fake API and does not permanently store newly added records.

When the API response ID was used directly in the application, multiple students could receive the same ID.

This caused problems when deleting or editing students because the application uses IDs to identify individual records.

## 2. Cause of the Problem

The issue was caused by using the ID returned by the fake API instead of generating unique IDs within the application.

The original code merged the API response into the new student object:

```typescript
const savedStudent: Student = {
    ...newStudent,
    ...response
};
```

Since the API response was placed after the new student object, its ID overwrote the original ID.

As a result, two different students could have the same ID.

## 3. Fix Implemented

To solve this issue, I implemented a unique ID generator in the StudentService.

The service maintains a `nextStudentId` variable and assigns a new ID whenever a student is added.

The application now uses the locally generated ID instead of the ID returned by JSONPlaceholder.

I also updated the Add, Edit and Delete operations to modify the shared student list through StudentService.

## 4. Testing Results

- Added two students and checked their POST requests in the Network tab.
- Confirmed that the fake API returned the same ID for both POST responses.
- Verified that the application assigned different IDs to the two students.
- Deleted one student and confirmed that only the selected record was removed.
- Edited a student and confirmed that only the selected record was updated.

## 5. Conclusion

The issue was caused by relying on IDs returned by a fake API that does not permanently store new records.

Using locally generated unique IDs resolved the duplicate ID problem and allowed the Add, Edit and Delete operations to work correctly within the application.
