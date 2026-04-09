import xlsx from 'xlsx';

const data = [
  {
    "CertificateID": "CERT-2023-001",
    "StudentName": "Alice Johnson",
    "InternshipDomain": "Software Engineering",
    "StartDate": "2023-06-01",
    "EndDate": "2023-08-31"
  },
  {
    "CertificateID": "CERT-2023-002",
    "StudentName": "Bob Smith",
    "InternshipDomain": "Data Science",
    "StartDate": "2023-05-15",
    "EndDate": "2023-08-15"
  },
  {
    "CertificateID": "CERT-2023-003",
    "StudentName": "Charlie Brown",
    "InternshipDomain": "Web Development",
    "StartDate": "2023-07-01",
    "EndDate": "2023-09-30"
  },
  {
    "CertificateID": "CERT-2023-004",
    "StudentName": "Diana Prince",
    "InternshipDomain": "UI/UX Design",
    "StartDate": "2023-06-15",
    "EndDate": "2023-09-15"
  },
  {
    "CertificateID": "CERT-2023-006",
    "StudentName": "Pradeep Karnan",
    "InternshipDomain": "Full Stack Development",
    "StartDate": "2023-06-15",
    "EndDate": "2023-09-15"
  },
  {
    "CertificateID": "CERT-2023-005",
    "StudentName": "Evan Wright",
    "InternshipDomain": "Machine Learning",
    "StartDate": "2023-05-01",
    "EndDate": "2023-07-31"
  }
];

const worksheet = xlsx.utils.json_to_sheet(data);
const workbook = xlsx.utils.book_new();
xlsx.utils.book_append_sheet(workbook, worksheet, "Students");

xlsx.writeFile(workbook, "sample_students.xlsx");
console.log("sample_students.xlsx created successfully!");
process.exit(0);
