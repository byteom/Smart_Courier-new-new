import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { useCreateShipment } from '../../hooks/useShipments';

const addressSchema = z.object({ contactName: z.string().min(1, 'Required'), phoneNumber: z.string().min(1, 'Required'), line1: z.string().min(1, 'Required'), line2: z.string().optional(), city: z.string().min(1, 'Required'), state: z.string().min(1, 'Required'), country: z.string().min(1, 'Required'), postalCode: z.string().min(1, 'Required') });
const packageSchema = z.object({ description: z.string().min(1, 'Required'), weightKg: z.coerce.number().positive(), lengthCm: z.coerce.number().positive(), widthCm: z.coerce.number().positive(), heightCm: z.coerce.number().positive(), fragile: z.boolean().default(false) });
const createSchema = z.object({ senderAddress: addressSchema, receiverAddress: addressSchema, packageDetails: packageSchema, serviceType: z.enum(['DOMESTIC', 'EXPRESS', 'INTERNATIONAL']), scheduledPickupDate: z.string().optional(), declaredValue: z.coerce.number().optional() });
type CreateForm = z.infer<typeof createSchema>;

interface CreateShipmentModalProps { isOpen: boolean; onClose: () => void; }

export function CreateShipmentModal({ isOpen, onClose }: CreateShipmentModalProps) {
  const createShipment = useCreateShipment();
  const defaults: CreateForm = { serviceType: 'DOMESTIC', senderAddress: { contactName: '', phoneNumber: '', line1: '', city: '', state: '', country: 'India', postalCode: '' }, receiverAddress: { contactName: '', phoneNumber: '', line1: '', city: '', state: '', country: 'India', postalCode: '' }, packageDetails: { description: '', weightKg: 1, lengthCm: 1, widthCm: 1, heightCm: 1, fragile: false } };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, formState: { errors }, reset } = useForm<CreateForm>({ resolver: zodResolver(createSchema), defaultValues: defaults } as any);
  const onSubmit = async (data: CreateForm) => { await createShipment.mutateAsync(data); reset(); onClose(); };
  const serviceTypes = [
    { value: 'DOMESTIC', label: 'Domestic' },
    { value: 'EXPRESS', label: 'Express' },
    { value: 'INTERNATIONAL', label: 'International' },
  ] as const;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Shipment">
      <form onSubmit={handleSubmit(onSubmit)} className="max-h-[75vh] space-y-5 overflow-y-auto pr-1">
        <div className="rounded-xl bg-neutral-50 p-4">
          <label className="mb-2.5 block text-[10px] font-bold uppercase tracking-widest text-neutral-400">Service Type</label>
          <div className="flex gap-2">
            {serviceTypes.map((type) => (
              <label key={type.value} className="cursor-pointer flex-1">
                <input type="radio" value={type.value} {...register('serviceType')} className="peer sr-only" />
                <div className="rounded-lg border-2 border-neutral-200 bg-white px-3 py-2.5 text-center text-xs font-bold text-neutral-600 transition-all peer-checked:border-violet-500 peer-checked:bg-violet-500 peer-checked:text-white">{type.label}</div>
              </label>
            ))}
          </div>
        </div>
        {[{ title: 'Sender Details', prefix: 'senderAddress' as const }, { title: 'Receiver Details', prefix: 'receiverAddress' as const }].map(({ title, prefix }) => (
          <div key={prefix} className="rounded-xl border border-neutral-200 p-4">
            <h4 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-neutral-400">{title}</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Contact Name" placeholder="e.g. Rahul Sharma" error={errors[prefix]?.contactName?.message} {...register(`${prefix}.contactName`)} />
              <Input label="Phone" placeholder="+91 98765 43210" error={errors[prefix]?.phoneNumber?.message} {...register(`${prefix}.phoneNumber`)} />
              <Input label="Address Line 1" placeholder="Street address" error={errors[prefix]?.line1?.message} {...register(`${prefix}.line1`)} />
              <Input label="Address Line 2" placeholder="Apt, suite, etc." {...register(`${prefix}.line2`)} />
              <Input label="City" placeholder="e.g. Mumbai" error={errors[prefix]?.city?.message} {...register(`${prefix}.city`)} />
              <Input label="State" placeholder="e.g. Maharashtra" error={errors[prefix]?.state?.message} {...register(`${prefix}.state`)} />
              <Input label="Country" placeholder="India" error={errors[prefix]?.country?.message} {...register(`${prefix}.country`)} />
              <Input label="PIN Code" placeholder="400001" error={errors[prefix]?.postalCode?.message} {...register(`${prefix}.postalCode`)} />
            </div>
          </div>
        ))}
        <div className="rounded-xl border border-neutral-200 p-4">
          <h4 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Package Details</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Description" placeholder="What's inside?" error={errors.packageDetails?.description?.message} {...register('packageDetails.description')} />
            <Input label="Weight (kg)" type="number" step="0.1" placeholder="e.g. 2.5" error={errors.packageDetails?.weightKg?.message} {...register('packageDetails.weightKg')} />
            <Input label="Length (cm)" type="number" step="0.1" placeholder="e.g. 30" error={errors.packageDetails?.lengthCm?.message} {...register('packageDetails.lengthCm')} />
            <Input label="Width (cm)" type="number" step="0.1" placeholder="e.g. 20" error={errors.packageDetails?.widthCm?.message} {...register('packageDetails.widthCm')} />
            <Input label="Height (cm)" type="number" step="0.1" placeholder="e.g. 15" error={errors.packageDetails?.heightCm?.message} {...register('packageDetails.heightCm')} />
            <div className="flex items-center gap-2 pt-7"><input type="checkbox" id="fragile" {...register('packageDetails.fragile')} className="h-4 w-4 rounded accent-violet-600" /><label htmlFor="fragile" className="text-sm text-neutral-700">Fragile item</label></div>
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 p-4">
          <h4 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Additional Info</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Scheduled Pickup" type="date" {...register('scheduledPickupDate')} />
            <Input label="Declared Value (₹)" type="number" step="0.01" placeholder="e.g. 5000" {...register('declaredValue')} />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-1"><Button variant="ghost" onClick={onClose} type="button">Cancel</Button><Button variant="primary" type="submit" isLoading={createShipment.isPending}>Create Shipment</Button></div>
      </form>
    </Modal>
  );
}