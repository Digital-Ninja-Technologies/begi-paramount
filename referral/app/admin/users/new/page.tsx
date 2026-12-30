'use client';
import { Need } from '@/components/shell';
import { PersonForm } from '@/components/person-form';

export default function Page() { return <Need any={['users.manage']}><PersonForm /></Need>; }
