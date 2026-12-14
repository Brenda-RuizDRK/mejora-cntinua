import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import Cards from "@/Components/Extrusores/Cards";

export default function Extrusores() {
    return (
        <AuthenticatedLayout>
            <Head title="Extrusores" />
            <div className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6">
                <Cards />
            </div>
        </AuthenticatedLayout>
    );
}
