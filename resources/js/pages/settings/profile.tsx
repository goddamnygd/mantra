import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const fileRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>();

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const initials = (auth.user.name ?? '')
        .split(' ')
        .map((part: string) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Profile"
                    description="Update your profile picture and account details"
                />

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            {/* Avatar */}
                            <div className="grid gap-2">
                                <Label>Profile picture</Label>

                                <div className="flex items-center gap-4">
                                    <Avatar className="h-20 w-20 overflow-hidden rounded-full">
                                        <AvatarImage
                                            src={preview ?? undefined}
                                            alt={auth.user.name}
                                            className="object-cover"
                                        />
                                        <AvatarFallback className="text-lg">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>

                                    <Input
                                        ref={fileRef}
                                        id="avatar"
                                        name="avatar"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={handleAvatarChange}
                                    />

                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => fileRef.current?.click()}
                                    >
                                        Change photo
                                    </Button>
                                </div>

                                <p className="text-muted-foreground text-xs">
                                    JPG, PNG or WEBP. Max 2MB.
                                </p>

                                <InputError message={errors.avatar} />
                            </div>

                            {/* Name */}
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>

                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="first_name">
                                        First name
                                    </Label>

                                    <Input
                                        id="first_name"
                                        name="first_name"
                                        defaultValue={
                                            auth.user.first_name ?? ''
                                        }
                                        required
                                        autoComplete="given-name"
                                        placeholder="First name"
                                    />

                                    <InputError message={errors.first_name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="last_name">Last name</Label>

                                    <Input
                                        id="last_name"
                                        name="last_name"
                                        defaultValue={auth.user.last_name ?? ''}
                                        required
                                        autoComplete="family-name"
                                        placeholder="Last name"
                                    />

                                    <InputError message={errors.last_name} />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.email}
                                    name="email"
                                    required
                                    autoComplete="username"
                                    placeholder="Email address"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.email}
                                />
                            </div>

                            {mustVerifyEmail &&
                                auth.user.email_verified_at === null && (
                                    <div>
                                        <p className="text-muted-foreground -mt-4 text-sm">
                                            Your email address is unverified.{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                            >
                                                Click here to re-send the
                                                verification email.
                                            </Link>
                                        </p>

                                        {status ===
                                            'verification-link-sent' && (
                                            <div className="mt-2 text-sm font-medium text-green-600">
                                                A new verification link has been
                                                sent to your email address.
                                            </div>
                                        )}
                                    </div>
                                )}

                            {/* Company / contact */}
                            <div className="grid gap-2">
                                <Label htmlFor="company_name">
                                    Company name
                                </Label>

                                <Input
                                    id="company_name"
                                    name="company_name"
                                    defaultValue={auth.user.company_name ?? ''}
                                    required
                                    autoComplete="organization"
                                    placeholder="Company name"
                                />

                                <InputError message={errors.company_name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="company_address">
                                    Company address
                                </Label>

                                <Input
                                    id="company_address"
                                    name="company_address"
                                    defaultValue={
                                        auth.user.company_address ?? ''
                                    }
                                    required
                                    autoComplete="street-address"
                                    placeholder="Company address"
                                />

                                <InputError message={errors.company_address} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="contact_number">
                                    Contact number
                                </Label>

                                <Input
                                    id="contact_number"
                                    name="contact_number"
                                    type="tel"
                                    defaultValue={
                                        auth.user.contact_number ?? ''
                                    }
                                    required
                                    autoComplete="tel"
                                    placeholder="Contact number"
                                />

                                <InputError message={errors.contact_number} />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Save
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <DeleteUser />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
