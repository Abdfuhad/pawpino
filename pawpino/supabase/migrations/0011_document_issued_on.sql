-- When the document was issued; for a vaccination certificate this is the vaccination date.
alter table pet_documents add column issued_on date;
