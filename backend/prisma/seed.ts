import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const engDept = await prisma.department.upsert({
    where: { code: 'ENG' },
    update: {},
    create: { name: 'Engineering', code: 'ENG' },
  });

  const hrDept = await prisma.department.upsert({
    where: { code: 'HR' },
    update: {},
    create: { name: 'Human Resources', code: 'HR' },
  });

  const dayShift = await prisma.shift.upsert({
    where: { name: 'Standard Day Shift' },
    update: {},
    create: { name: 'Standard Day Shift', startTime: '09:00', endTime: '17:00', timezone: 'UTC', isOvernight: false },
  });

  await prisma.shift.upsert({
    where: { name: 'Night Operations Shift' },
    update: {},
    create: { name: 'Night Operations Shift', startTime: '22:00', endTime: '06:00', timezone: 'UTC', isOvernight: true },
  });

  const users: { email: string; role: Role; firstName: string; lastName: string; code: string; deptId: string }[] = [
    { email: 'admin@peoplecore.local', role: 'ADMIN', firstName: 'Alex', lastName: 'Admin', code: 'EMP-1001', deptId: engDept.id },
    { email: 'hr@peoplecore.local', role: 'HR_OFFICER', firstName: 'Hannah', lastName: 'HR', code: 'EMP-1002', deptId: hrDept.id },
    { email: 'payroll@peoplecore.local', role: 'PAYROLL_SPECIALIST', firstName: 'Pat', lastName: 'Payroll', code: 'EMP-1003', deptId: hrDept.id },
    { email: 'manager@peoplecore.local', role: 'MANAGER', firstName: 'Morgan', lastName: 'Manager', code: 'EMP-1004', deptId: engDept.id },
    { email: 'employee@peoplecore.local', role: 'EMPLOYEE', firstName: 'Elena', lastName: 'Employee', code: 'EMP-1005', deptId: engDept.id },
  ];

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { email: u.email, passwordHash, role: u.role },
    });

    const emp = await prisma.employee.upsert({
      where: { email: u.email },
      update: {},
      create: {
        employeeCode: u.code,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        joiningDate: new Date('2025-01-15'),
        userId: user.id,
        departmentId: u.deptId,
        shiftId: dayShift.id,
      },
    });

    await prisma.salaryStructure.upsert({
      where: { employeeId: emp.id },
      update: {},
      create: {
        employeeId: emp.id,
        basicSalary: 6000,
        allowances: 500,
        deductions: 200,
        taxRate: 0.1,
      },
    });
  }

  await prisma.aiDocumentChunk.createMany({
    data: [
      {
        sourceType: 'POLICY',
        sourceId: 'leave-policy-2026',
        title: 'Annual Leave Policy 2026',
        content: 'Full-time employees accrue 20 days of annual leave per calendar year. Leave requests must not overlap.',
        accessRole: 'EMPLOYEE',
      },
      {
        sourceType: 'POLICY',
        sourceId: 'payroll-policy-2026',
        title: 'Payroll Schedule & Rounding',
        content: 'Payroll is processed monthly using Decimal arithmetic with HALF_UP rounding. Approved runs are immutable.',
        accessRole: 'EMPLOYEE',
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seeded PeopleCore synthetic data.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
