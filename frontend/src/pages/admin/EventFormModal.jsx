import { useState } from "react";
import toast from "react-hot-toast";
import { eventService } from "../../services";
import { getApiError } from "../../services/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import { Input, Select, Textarea } from "../../components/ui/Input";
import { useFetch } from "../../hooks/useFetch";

const CATEGORIES = [
  "Music", "Conference", "Workshop", "Tech", "Food & Drink",
  "Sports & Fitness", "Art & Culture", "Community", "Networking", "Entertainment",
];

const empty = {
  title: "",
  description: "",
  category: "Music",
  venue: "",
  city: "",
  date: "",
  time: "",
  imageUrl: "",
  price: "",
  capacity: "",
  status: "published",
};

export default function EventFormModal({ event, onClose, onSaved }) {
  const { data: cities } = useFetch(() => eventService.cities(), []);
  const isEdit = Boolean(event);

  const [form, setForm] = useState(() =>
    event
      ? {
          title: event.title,
          description: event.description,
          category: event.category,
          venue: event.venue,
          city: event.city,
          date: new Date(event.date).toISOString().slice(0, 10),
          time: event.time || "",
          imageUrl: event.imageUrl || "",
          price: event.price,
          capacity: event.capacity,
          status: event.status,
        }
      : empty
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 5) next.title = "Title must be at least 5 characters.";
    if (form.description.trim().length < 40) next.description = "Give attendees a real description (min. 40 characters).";
    if (!form.venue.trim()) next.venue = "Venue is required.";
    if (!form.city.trim()) next.city = "City is required.";
    if (!form.date) next.date = "Pick a date.";
    if (form.price === "" || Number(form.price) < 0) next.price = "Enter a valid price (0 for free).";
    if (!form.capacity || Number(form.capacity) < 1) next.capacity = "Capacity must be at least 1.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        capacity: Number(form.capacity),
      };
      if (isEdit) {
        await eventService.update(event._id, payload);
        toast.success("Event updated");
      } else {
        await eventService.create(payload);
        toast.success("Event created");
      }
      onSaved();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit event" : "Create event"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="event-form" loading={busy}>
            {isEdit ? "Save changes" : "Create event"}
          </Button>
        </>
      }
    >
      <form id="event-form" onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Title" required error={errors.title}>
          {({ id, describedBy }) => (
            <Input
              id={id}
              aria-describedby={describedBy}
              placeholder="e.g. Sunset Jazz on the Roof"
              value={form.title}
              onChange={setField("title")}
              error={errors.title}
              maxLength={120}
            />
          )}
        </Field>

        <Field label="Description" required error={errors.description}>
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              aria-describedby={describedBy}
              rows={5}
              placeholder="What happens at this event? Who is it for? What should people bring?"
              value={form.description}
              onChange={setField("description")}
              error={errors.description}
              maxLength={5000}
            />
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" required>
            {({ id }) => (
              <Select id={id} value={form.category} onChange={setField("category")}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Status" required>
            {({ id }) => (
              <Select id={id} value={form.status} onChange={setField("status")}>
                <option value="published">Published (visible to everyone)</option>
                <option value="draft">Draft (hidden)</option>
                <option value="cancelled">Cancelled</option>
              </Select>
            )}
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Venue" required error={errors.venue}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                placeholder="e.g. GEC Convention Hall"
                value={form.venue}
                onChange={setField("venue")}
                error={errors.venue}
              />
            )}
          </Field>
          <Field label="City" required error={errors.city}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                list="cities-list"
                placeholder="e.g. Chattogram"
                value={form.city}
                onChange={setField("city")}
                error={errors.city}
              />
            )}
          </Field>
          <datalist id="cities-list">
            {(cities || []).map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Date" required error={errors.date}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                type="date"
                value={form.date}
                onChange={setField("date")}
                error={errors.date}
              />
            )}
          </Field>
          <Field label="Time">
            {({ id }) => (
              <Input id={id} placeholder="e.g. 6:00 PM" value={form.time} onChange={setField("time")} />
            )}
          </Field>
          <Field label="Image URL">
            {({ id }) => (
              <Input id={id} placeholder="https://…" value={form.imageUrl} onChange={setField("imageUrl")} />
            )}
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Ticket price (৳)" required error={errors.price}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                type="number"
                min="0"
                step="any"
                placeholder="0 = free"
                value={form.price}
                onChange={setField("price")}
                error={errors.price}
              />
            )}
          </Field>
          <Field label="Capacity" required error={errors.capacity}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                type="number"
                min="1"
                placeholder="e.g. 200"
                value={form.capacity}
                onChange={setField("capacity")}
                error={errors.capacity}
              />
            )}
          </Field>
        </div>
      </form>
    </Modal>
  );
}
