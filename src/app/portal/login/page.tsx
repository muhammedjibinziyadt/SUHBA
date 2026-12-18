import { redirect } from 'next/navigation';

export default function PortalLoginRedirectPage() {
    redirect('/admin/login');
}
