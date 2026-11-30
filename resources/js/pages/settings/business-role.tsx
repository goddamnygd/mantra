// resources/js/pages/settings/business-role.tsx

import { router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { account, businessRole } from '@/routes/settings';

type Member = {
    id: number;
    name: string;
    role_id: number | null;
    role: string | null;
};

type RoleItem = {
    id: number;
    name: string;
    permissions: string[];
    users_count: number;
    permissions_on: number;
    permissions_total: number;
    last_modified: string | null;
    is_protected: boolean;
};

type PermissionOption = {
    key: string;
    label: string;
    description: string;
};

type Props = {
    members: Member[];
    roles: RoleItem[];
    permissionOptions: PermissionOption[];
};

/* ---------- helpers ---------- */

function initials(name: string): string {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    const first = parts[0][0];
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
}

function avatarStyle(name: string) {
    let hue = 0;
    for (const ch of name) hue = (hue * 31 + ch.charCodeAt(0)) % 360;

    return {
        backgroundImage: `linear-gradient(180deg, hsl(${hue} 85% 55%), hsl(${hue} 85% 82%))`,
    };
}

function formatDate(value: string | null): string {
    if (!value) return '—';

    return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

/* ---------- small UI pieces ---------- */

function Avatar({ name, className }: { name: string; className?: string }) {
    return (
        <span
            aria-hidden
            style={avatarStyle(name)}
            className={cn(
                'flex shrink-0 items-center justify-center rounded-full font-bold text-black',
                className,
            )}
        >
            {initials(name)}
        </span>
    );
}

function Switch({
    checked,
    onChange,
    disabled,
    label,
}: {
    checked: boolean;
    onChange: (next: boolean) => void;
    disabled?: boolean;
    label: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={cn(
                'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                'disabled:cursor-not-allowed disabled:opacity-60',
                checked ? 'bg-primary' : 'bg-muted-foreground/30',
            )}
        >
            <span
                className={cn(
                    'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform',
                    checked && 'translate-x-5',
                )}
            />
        </button>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl bg-muted/60 p-3 text-center">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 rounded-lg bg-background/70 px-2 py-3 text-xl font-bold">
                {value}
            </p>
        </div>
    );
}

/* ---------- Manage permissions dialog ---------- */

function PermissionsForm({
    member,
    role,
    roles,
    options,
    base,
    onClose,
}: {
    member: Member;
    role: RoleItem | undefined;
    roles: RoleItem[];
    options: PermissionOption[];
    base: string;
    onClose: () => void;
}) {
    const form = useForm<{ permissions: string[] }>({
        permissions: role?.permissions ?? [],
    });

    const isOwner = role?.is_protected ?? false;
    const total = options.length;
    const on = isOwner ? total : form.data.permissions.length;

    const toggle = (key: string, next: boolean) => {
        form.setData(
            'permissions',
            next
                ? [...form.data.permissions, key]
                : form.data.permissions.filter((k) => k !== key),
        );
    };

    const changeRole = (roleId: number) => {
        router.put(
            `${base}/users/${member.id}`,
            { role_id: roleId },
            { preserveScroll: true },
        );
    };

    const save = () => {
        if (!role) return;

        form.put(`${base}/${role.id}/permissions`, {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    const remove = () => {
        if (!role) return;

        router.delete(`${base}/${role.id}`, {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    return (
        <>
            <DialogHeader className="flex-row items-start justify-between gap-4 pr-6">
                <div className="space-y-1">
                    <DialogTitle className="text-2xl">
                        Manage permissions
                    </DialogTitle>
                    <DialogDescription>
                        Set what this role can access.
                        {role && role.users_count > 1
                            ? ` Changes apply to all ${role.users_count} users with this role.`
                            : ''}
                    </DialogDescription>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-muted/60 py-1 pr-4 pl-1">
                    <Avatar name={member.name} className="size-8 text-xs" />
                    <div className="leading-tight">
                        <p className="text-sm font-medium">{member.name}</p>
                        <p className="text-xs text-muted-foreground">
                            {member.role ?? 'No role'}
                        </p>
                    </div>
                </div>
            </DialogHeader>

            <div className="space-y-2">
                <Label htmlFor="member-role">Role</Label>
                <select
                    id="member-role"
                    value={member.role_id ?? ''}
                    onChange={(e) => changeRole(Number(e.target.value))}
                    className="h-9 w-full rounded-md border bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    {member.role_id === null && (
                        <option value="" disabled>
                            Select a role
                        </option>
                    )}
                    {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                            {r.name}
                        </option>
                    ))}
                </select>
            </div>

            {role ? (
                <>
                    {isOwner && (
                        <p className="rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
                            Owners always have full access, so these
                            permissions can’t be changed.
                        </p>
                    )}

                    <div className="grid gap-x-10 gap-y-4 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
                        {options.map((option) => (
                            <div
                                key={option.key}
                                className="flex items-center justify-between gap-4"
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        {option.label}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {option.description}
                                    </p>
                                </div>
                                <Switch
                                    label={option.label}
                                    disabled={isOwner}
                                    checked={
                                        isOwner ||
                                        form.data.permissions.includes(
                                            option.key,
                                        )
                                    }
                                    onChange={(next) =>
                                        toggle(option.key, next)
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    {form.errors.permissions && (
                        <p className="text-sm text-destructive">
                            {form.errors.permissions}
                        </p>
                    )}

                    <div className="grid grid-cols-3 gap-3">
                        <Stat
                            label="Users"
                            value={String(role.users_count)}
                        />
                        <Stat
                            label="Permissions on"
                            value={`${on}/${total}`}
                        />
                        <Stat
                            label="Last modified"
                            value={formatDate(role.last_modified)}
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        {!isOwner ? (
                            <Button
                                onClick={save}
                                disabled={form.processing || !form.isDirty}
                            >
                                Save changes
                            </Button>
                        ) : (
                            <span />
                        )}

                        {!role.is_protected && role.users_count === 0 && (
                            <Button
                                variant="ghost"
                                className="text-destructive"
                                onClick={remove}
                            >
                                Delete role
                            </Button>
                        )}
                    </div>
                </>
            ) : (
                <p className="rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
                    This person has no role yet. Select one above to manage
                    its permissions.
                </p>
            )}
        </>
    );
}

/* ---------- Add role dialog ---------- */

function AddRoleDialog({
    open,
    onOpenChange,
    base,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    base: string;
}) {
    const form = useForm({ name: '', permissions: [] as string[] });

    const submit = (e: React.SyntheticEvent) => {
        e.preventDefault();

        form.post(base, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add role</DialogTitle>
                    <DialogDescription>
                        Name the role now. You can set its permissions after
                        it’s created.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-2">
                    <Label htmlFor="role-name">Role name</Label>
                    <Input
                        id="role-name"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        placeholder="Cashier"
                        maxLength={50}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && submit(e)}
                    />
                    {form.errors.name && (
                        <p className="text-sm text-destructive">
                            {form.errors.name}
                        </p>
                    )}
                </div>

                <Button
                    onClick={submit}
                    disabled={form.processing || !form.data.name.trim()}
                >
                    Add role
                </Button>
            </DialogContent>
        </Dialog>
    );
}

/* ---------- Page ---------- */

export default function BusinessRole({
    members,
    roles,
    permissionOptions,
}: Props) {
    const base = businessRole().url;

    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [addOpen, setAddOpen] = useState(false);

    // Derived from props so the dialog reflects fresh data after each save.
    const selected = members.find((m) => m.id === selectedId) ?? null;
    const selectedRole = roles.find((r) => r.id === selected?.role_id);

    return (
        <div className="space-y-6">
            <div className="rounded-xl bg-muted/40 p-5">
                <h2 className="text-xl font-semibold">Business roles</h2>
                <p className="text-sm text-muted-foreground">
                    Manage the list of active personnel in the shop
                </p>
            </div>

            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                {members.map((member) => (
                    <li key={member.id}>
                        <button
                            type="button"
                            onClick={() => setSelectedId(member.id)}
                            className="flex h-full w-full flex-col items-center gap-3 rounded-xl bg-muted/40 p-6 transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <Avatar
                                name={member.name}
                                className="size-20 text-3xl"
                            />
                            <span className="text-center">
                                <span className="block text-sm font-semibold">
                                    {member.name}
                                </span>
                                <span className="block text-sm text-muted-foreground">
                                    {member.role ?? 'No role'}
                                </span>
                            </span>
                        </button>
                    </li>
                ))}

                <li>
                    <button
                        type="button"
                        onClick={() => setAddOpen(true)}
                        className="flex h-full min-h-44 w-full flex-col items-center justify-center gap-2 rounded-xl bg-muted/40 p-6 text-muted-foreground transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        <Plus className="size-6" />
                        <span className="text-sm font-semibold text-foreground">
                            Add role
                        </span>
                    </button>
                </li>
            </ul>

            <Dialog
                open={selected !== null}
                onOpenChange={(open) => !open && setSelectedId(null)}
            >
                <DialogContent className="max-h-[90vh] gap-5 overflow-y-auto sm:max-w-2xl">
                    {selected && (
                        <PermissionsForm
                            // Remount when the person or their role changes
                            // so the toggles reset to the right role.
                            key={`${selected.id}-${selected.role_id}`}
                            member={selected}
                            role={selectedRole}
                            roles={roles}
                            options={permissionOptions}
                            base={base}
                            onClose={() => setSelectedId(null)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <AddRoleDialog
                open={addOpen}
                onOpenChange={setAddOpen}
                base={base}
            />
        </div>
    );
}

BusinessRole.layout = {
    breadcrumbs: [
        { title: 'Settings', href: account() },
        { title: 'Business role', href: businessRole() },
    ],
};