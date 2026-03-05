import { columns } from "./columns"
import { payments } from "./data"
import { DataTable } from "./data-table"
export default function TestTablePage() {
    return (
    <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold text-center mb-4">Data Table Test</h1>
            <DataTable columns={columns} data={payments} />
    </div>

    )
}
