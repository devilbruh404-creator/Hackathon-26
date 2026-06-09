import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useListAnnouncements, useCreateAnnouncement } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function AdminAnnouncements() {
  const { data: announcements, refetch } = useListAnnouncements();
  const createMutation = useCreateAnnouncement();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      await createMutation.mutateAsync({
        data: { title, content }
      });
      toast({ title: "Announcement Published" });
      setTitle("");
      setContent("");
      refetch();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to create announcement",
        description: err.message,
      });
    }
  };

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-card p-6 rounded-lg shadow-sm border sticky top-6">
            <h2 className="text-xl font-bold mb-4">New Announcement</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input 
                  id="title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="e.g. Lunch is ready!"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea 
                  id="content" 
                  value={content} 
                  onChange={(e) => setContent(e.target.value)} 
                  placeholder="Details..."
                  rows={5}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Publishing..." : "Publish Announcement"}
              </Button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-card p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-bold mb-6">Published Announcements</h2>
            <div className="space-y-4">
              {announcements?.length ? announcements.map(ann => (
                <div key={ann.id} className="p-4 border rounded-lg bg-muted/20">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{ann.title}</h3>
                    <span className="text-xs text-muted-foreground">{new Date(ann.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-muted-foreground">{ann.content}</p>
                </div>
              )) : (
                <p className="text-center py-8 text-muted-foreground">No announcements published yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
