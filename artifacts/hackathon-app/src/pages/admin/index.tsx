import { useGetAdminStats, useAdminListRegistrations, useApproveRegistration, useRejectRegistration, useGetAdminCharts } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";

const COLORS = ['#003D7A', '#FFB81C', '#00A859', '#E03C31', '#8C4799', '#F2A900'];

export default function AdminOverview() {
  const { data: stats } = useGetAdminStats();
  const { data: charts } = useGetAdminCharts();
  
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  // Need to pass correct query params based on types
  const params: any = {};
  if (search) params.search = search;
  if (statusFilter && statusFilter !== "all") params.status = statusFilter;
  
  const { data: registrationsData, refetch } = useAdminListRegistrations(params);
  
  const approveMutation = useApproveRegistration();
  const rejectMutation = useRejectRegistration();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleApprove = async (id: number) => {
    try {
      await approveMutation.mutateAsync({ id });
      refetch();
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast({ title: "Approved" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    }
  };

  const handleReject = async (id: number) => {
    try {
      await rejectMutation.mutateAsync({ id });
      refetch();
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast({ title: "Rejected" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-orange-500";
      case "confirmed": return "bg-green-500";
      case "rejected": return "bg-red-500";
      case "checked_in": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <AdminLayout>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card p-4 rounded-lg shadow-sm border">
          <p className="text-sm text-muted-foreground">Total Registrations</p>
          <p className="text-3xl font-bold">{stats?.totalRegistrations || 0}</p>
        </div>
        <div className="bg-card p-4 rounded-lg shadow-sm border">
          <p className="text-sm text-muted-foreground">Confirmed</p>
          <p className="text-3xl font-bold text-green-600">{stats?.confirmed || 0}</p>
        </div>
        <div className="bg-card p-4 rounded-lg shadow-sm border">
          <p className="text-sm text-muted-foreground">Pending</p>
          <p className="text-3xl font-bold text-orange-500">{stats?.pending || 0}</p>
        </div>
        <div className="bg-card p-4 rounded-lg shadow-sm border">
          <p className="text-sm text-muted-foreground">Checked In</p>
          <p className="text-3xl font-bold text-blue-600">{stats?.checkedIn || 0}</p>
        </div>
      </div>

      {charts && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-card p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">By Track</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.byTrack}>
                  <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">By Department</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={charts.byDepartment} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius={80}>
                    {charts.byDepartment.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Registration Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.registrationTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="var(--color-accent)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="bg-card rounded-lg shadow-sm border p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Registrations</h2>
          <div className="flex gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="checked_in">Checked In</SelectItem>
              </SelectContent>
            </Select>
            <Input 
              placeholder="Search teams..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Team Name</TableHead>
              <TableHead>Track</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {registrationsData?.data?.map((reg) => (
              <TableRow key={reg.id}>
                <TableCell className="font-mono text-xs">{reg.registrationId}</TableCell>
                <TableCell className="font-medium">{reg.teamName}</TableCell>
                <TableCell>{reg.track}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(reg.status)}>{reg.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  {reg.status === "pending" && (
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="default" onClick={() => handleApprove(reg.id)}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleReject(reg.id)}>Reject</Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {!registrationsData?.data?.length && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No registrations found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}
