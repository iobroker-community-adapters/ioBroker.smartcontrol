import React from 'react';
import { TextField } from '@mui/material';

// Tippen bleibt lokal; Config erst beim Verlassen des Feldes.
// Warum: schon nach 400 ms hat jsonConfig die Zone neu gebaut und das Akkordeon zugeklappt.
export default function StickyTextField(props: {
    value: string;
    onCommit: (value: string) => void;
    label?: string;
    fullWidth?: boolean;
    multiline?: boolean;
    size?: 'small' | 'medium';
    type?: string;
    variant?: 'standard' | 'outlined' | 'filled';
    placeholder?: string;
    helperText?: React.ReactNode;
}): React.JSX.Element {
    const { value, onCommit, ...rest } = props;
    const [local, setLocal] = React.useState(value);
    const focused = React.useRef(false);
    const localRef = React.useRef(local);
    const onCommitRef = React.useRef(onCommit);
    localRef.current = local;
    onCommitRef.current = onCommit;

    React.useEffect(() => {
        if (!focused.current) {
            setLocal(value);
        }
    }, [value]);

    React.useEffect(
        () => () => {
            if (focused.current) {
                onCommitRef.current(localRef.current);
            }
        },
        [],
    );

    return (
        <TextField
            {...rest}
            value={local}
            onClick={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
            onFocus={() => {
                focused.current = true;
            }}
            onChange={e => {
                const next = e.target.value;
                localRef.current = next;
                setLocal(next);
            }}
            onBlur={() => {
                focused.current = false;
                onCommit(localRef.current);
            }}
        />
    );
}
