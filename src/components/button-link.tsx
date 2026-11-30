import {Button, buttonVariants} from '@/components/ui/button.tsx';
import * as React from 'react';
import type {VariantProps} from 'class-variance-authority';

export function ButtonLink({
    href,
    content,
    target,
    rel,
    ...props
}: React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
    href: string;
    content: string;
    target?: string;
    rel?: string;
}) {
    return (
        <Button asChild {...props}>
            <a href={href} target={target} rel={rel}>{content}</a>
        </Button>
    )
}
