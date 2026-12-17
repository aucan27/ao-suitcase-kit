import { useState } from 'react';
import { DatePicker, Form, Input, InputNumber, Modal, Select, Steps, Switch } from 'antd';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import type { Dayjs } from 'dayjs';
import type { CreateOrderCommand } from '../../../types/order';
import { FormFieldLabel } from '../../atoms/FormFieldLabel/FormFieldLabel';
import { ActionButton } from '../../atoms/ActionButton/ActionButton';
import './NewRequestWizard.scss';

interface NewRequestWizardProps {
  open: boolean;
  loading: boolean;
  onCancel: () => void;
  onSubmit: (request: CreateOrderCommand) => void;
}

interface RequestFormValues {
  schoolName: string;
  customerAccount?: string;
  billingAccountNo: string;
  isBagged: boolean;
  remoteId?: string;
  laptopNo?: string;
  suitcaseNo?: string;
  posNo?: string;
  scannerNo?: string;
  streetAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  ceremonyDate: Dayjs;
  requiredByDate: Dayjs;
  shippingDate?: Dayjs;
  expectedSuitcaseReturnDate?: Dayjs;
  canShipEarly: boolean;
  onsiteLeadName: string;
  onsiteLeadEmail: string;
  onsiteLeadPhone: string;
  salesRepName: string;
  scannerNeeded: number;
  posNeeded: number;
  rollsNeeded: number;
  onsiteLabelsNeeded: number;
  orderType: string;
  orderKind: string;
  orderPoNumber?: string;
  alphaPack: boolean;
  comments?: string;
}

const stepFields: (keyof RequestFormValues)[][] = [
  ['schoolName', 'billingAccountNo', 'isBagged', 'remoteId', 'laptopNo', 'suitcaseNo', 'posNo', 'scannerNo'],
  ['ceremonyDate', 'requiredByDate', 'shippingDate', 'expectedSuitcaseReturnDate', 'canShipEarly'],
  ['onsiteLeadName', 'onsiteLeadEmail', 'onsiteLeadPhone', 'salesRepName'],
  ['scannerNeeded', 'posNeeded', 'rollsNeeded', 'onsiteLabelsNeeded'],
];

const stepItems = [
  { title: 'School data' },
  { title: 'Celebration data' },
  { title: 'School representative' },
  { title: 'Request data' },
];

const toApiDate = (value?: Dayjs) => value?.format('YYYY-MM-DDT00:00:00') ?? null;

export const NewRequestWizard = ({ open, loading, onCancel, onSubmit }: NewRequestWizardProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [form] = Form.useForm<RequestFormValues>();

  const closeWizard = () => {
    form.resetFields();
    setCurrentStep(0);
    onCancel();
  };

  const goNext = async () => {
    await form.validateFields(stepFields[currentStep]);
    setCurrentStep(step => step + 1);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    onSubmit({
      submittedByUserId: null,
      processingAgentId: null,
      entryAgentId: null,
      orderType: values.orderType,
      orderKind: values.orderKind,
      schoolName: values.schoolName.trim(),
      customerAccount: values.customerAccount?.trim() || null,
      billingAccountNo: values.billingAccountNo?.trim() || null,
      remoteId: values.remoteId?.trim() || null,
      laptopNo: values.laptopNo?.trim() || null,
      suitcaseNo: values.suitcaseNo?.trim() || null,
      posNo: values.posNo?.trim() || null,
      scannerNo: values.scannerNo?.trim() || null,
      onsiteLeadName: values.onsiteLeadName.trim(),
      onsiteLeadEmail: values.onsiteLeadEmail.trim(),
      onsiteLeadPhone: values.onsiteLeadPhone.trim(),
      salesRepName: values.salesRepName.trim(),
      scannerNeeded: values.scannerNeeded,
      posNeeded: values.posNeeded,
      rollsNeeded: values.rollsNeeded,
      onsiteLabelsNeeded: values.onsiteLabelsNeeded,
      shipTo: 'School',
      streetAddress: values.streetAddress?.trim() || null,
      state: values.state?.trim() || null,
      city: values.city?.trim() || null,
      zipCode: values.zipCode?.trim() || null,
      sendInvoiceTo: values.customerAccount?.trim() || null,
      alphaPack: values.alphaPack,
      orderPoNumber: values.orderPoNumber?.trim() || null,
      bag: values.isBagged ? 'BAG' : 'NON_BAG',
      requiredByDate: toApiDate(values.requiredByDate),
      requestedDeliveryDate: toApiDate(values.requiredByDate),
      ceremonyDate: toApiDate(values.ceremonyDate),
      graduationDate: toApiDate(values.ceremonyDate),
      shippingDate: toApiDate(values.shippingDate),
      distributionDate: toApiDate(values.shippingDate),
      expectedSuitcaseReturnDate: toApiDate(values.expectedSuitcaseReturnDate),
      canShipEarly: values.canShipEarly,
      comments: values.comments?.trim() || null,
    });
  };

  return (
    <Modal
      className="new-request-wizard"
      title="New Request"
      open={open}
      onCancel={closeWizard}
      maskClosable={false}
      footer={null}
      width={760}
      destroyOnHidden
    >
      <Steps current={currentStep} items={stepItems} />

      <Form
        form={form}
        layout="vertical"
        className="new-request-form"
        initialValues={{ alphaPack: false, canShipEarly: false, isBagged: false }}
      >
        <div hidden={currentStep !== 0}>
          <Form.Item
            name="schoolName"
            label={<FormFieldLabel>School Name</FormFieldLabel>}
            rules={[{ required: true, message: 'Please select a School' }]}
          >
            <Select>
              <Select.Option value="School A">School A</Select.Option>
              <Select.Option value="School B">School B</Select.Option>
            </Select>
          </Form.Item>
          <div className="new-request-form-row-75-25">
            <Form.Item
              name="billingAccountNo"
              label={<FormFieldLabel>Billing Account No.</FormFieldLabel>}
              rules={[{ required: true, message: 'Billing Account No. is required' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="isBagged" label={<FormFieldLabel>BAG/non BAG</FormFieldLabel>} valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
          <div className="new-request-form-row">
            <Form.Item name="remoteId" label={<FormFieldLabel>Remote ID</FormFieldLabel>}>
              <Input />
            </Form.Item>
            <Form.Item name="laptopNo" label={<FormFieldLabel>Laptop#</FormFieldLabel>}>
              <Input />
            </Form.Item>
          </div>
          <div className="new-request-form-row new-request-form-row-three">
            <Form.Item name="suitcaseNo" label={<FormFieldLabel>Suitcase#</FormFieldLabel>}>
              <Input />
            </Form.Item>
            <Form.Item name="posNo" label={<FormFieldLabel>POS#</FormFieldLabel>}>
              <Input />
            </Form.Item>
            <Form.Item name="scannerNo" label={<FormFieldLabel>Scanner#</FormFieldLabel>}>
              <Input />
            </Form.Item>
          </div>
        </div>

        <div hidden={currentStep !== 1}>
          <div className="new-request-form-row">
            <Form.Item
              name="requiredByDate"
              label={<FormFieldLabel>Required By Date</FormFieldLabel>}
              rules={[{ required: true, message: 'Required By Date is required' }]}
            >
              <DatePicker />
            </Form.Item>
            <Form.Item
              name="ceremonyDate"
              label={<FormFieldLabel>Ceremony Date (s)</FormFieldLabel>}
              rules={[{ required: true, message: 'Ceremony Date is required' }]}
            >
              <DatePicker />
            </Form.Item>
          </div>
          <div className="new-request-form-row">
            <Form.Item
              name="shippingDate"
              label={<FormFieldLabel>Shipping Date</FormFieldLabel>}
              rules={[{ required: true, message: 'Shipping Date is required' }]}
            >
              <DatePicker />
            </Form.Item>
            <Form.Item name="shippingInfo" label={<FormFieldLabel>Shipping Info</FormFieldLabel>}>
              <Input />
            </Form.Item>
          </div>
          <div className="new-request-form-row">
            <Form.Item
              name="expectedSuitcaseReturnDate"
              label={<FormFieldLabel>Expected Suitcase Return Date</FormFieldLabel>}
            >
              <DatePicker />
            </Form.Item>
            <Form.Item name="sharedKits" label={<FormFieldLabel>Shared Kits</FormFieldLabel>} valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
          <Form.Item name="details" label={<FormFieldLabel>Details</FormFieldLabel>}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item
            name="canShipEarly"
            label={<FormFieldLabel>Can ship early</FormFieldLabel>}
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </div>

        <div hidden={currentStep !== 2}>
          <Form.Item
            name="onsiteLeadName"
            label={<FormFieldLabel>Onsite Lead's Name</FormFieldLabel>}
            rules={[{ required: true, message: "Please enter Onsite Lead's Name" }]}
          >
            <Input />
          </Form.Item>
          <div className="new-request-form-row">
            <Form.Item
              name="onsiteLeadEmail"
              label={<FormFieldLabel>Onsite Lead's Email Address</FormFieldLabel>}
              rules={[
                { required: true, message: "Please enter Onsite Lead's Email Address" },
                { type: 'email', message: "Please enter a valid Onsite Lead's Email Address" },
              ]}
            >
              <Input type="email" />
            </Form.Item>
            <Form.Item
              name="onsiteLeadPhone"
              label={<FormFieldLabel>Onsite Lead's Phone Number</FormFieldLabel>}
              rules={[
                { required: true, message: "Please enter Onsite Lead's Phone Number" },
                {
                  pattern: /^[+\d][\d\s().-]{6,19}$/,
                  message: "Please enter a valid Onsite Lead's Phone Number",
                },
              ]}
            >
              <Input />
            </Form.Item>
          </div>
          <Form.Item
            name="salesRepName"
            label={<FormFieldLabel>Sales Rep's Name</FormFieldLabel>}
            rules={[{ required: true, message: "Please enter Sales Rep's Name" }]}
          >
            <Input />
          </Form.Item>
        </div>

        <div hidden={currentStep !== 3}>
          <div className="new-request-form-row">
            <Form.Item
              name="scannerNeeded"
              label={<FormFieldLabel>Scanner Needed</FormFieldLabel>}
              rules={[
                { required: true, message: 'Please enter Scanner Needed' },
                { type: 'number', min: 0, max: 3, message: 'Scanner Needed must be between 0 and 3' },
              ]}
            >
              <InputNumber min={0} max={3} precision={0} />
            </Form.Item>
            <Form.Item
              name="posNeeded"
              label={<FormFieldLabel>POS Needed</FormFieldLabel>}
              rules={[
                { required: true, message: 'Please enter POS Needed' },
                { type: 'number', min: 0, max: 2, message: 'POS Needed must be between 0 and 2' },
              ]}
            >
              <InputNumber min={0} max={2} precision={0} />
            </Form.Item>
          </div>
          <div className="new-request-form-row">
            <Form.Item
              name="rollsNeeded"
              label={<FormFieldLabel>Rolls Needed</FormFieldLabel>}
              rules={[
                { required: true, message: 'Please enter Rolls Needed' },
                { type: 'number', min: 0, max: 10, message: 'Rolls Needed must be between 0 and 10' },
              ]}
            >
              <InputNumber min={0} max={10} precision={0} />
            </Form.Item>
            <Form.Item
              name="onsiteLabelsNeeded"
              label={<FormFieldLabel>Onsite Labels Needed</FormFieldLabel>}
              rules={[
                { required: true, message: 'Please enter Onsite Labels Needed' },
                { type: 'number', min: 0, max: 1000, message: 'Onsite Labels Needed must be between 0 and 1000' },
              ]}
            >
              <InputNumber min={0} max={1000} precision={0} />
            </Form.Item>
          </div>
          <div className="new-request-form-row new-request-form-row-three">
            <Form.Item
              name="studentListGenerated"
              label={<FormFieldLabel>Student List Generated</FormFieldLabel>}
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Form.Item
              name="studentListUploaded"
              label={<FormFieldLabel>Student List Uploaded</FormFieldLabel>}
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Form.Item
              name="setUpCompletionDate"
              label={<FormFieldLabel>Set Up Completion Date</FormFieldLabel>}
              rules={[{ required: true, message: 'Set Up Completion Date is required' }]}
            >
              <DatePicker />
            </Form.Item>
          </div>
          <Form.Item name="notes" label={<FormFieldLabel>Notes</FormFieldLabel>}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </div>
      </Form>

      <div className="new-request-wizard-actions">
        <ActionButton variant="ghost" icon={<X size={14} />} onClick={closeWizard}>
          Cancel
        </ActionButton>
        {currentStep > 0 && (
          <ActionButton variant="ghost" icon={<ArrowLeft size={14} />} onClick={() => setCurrentStep(step => step - 1)}>
            Back
          </ActionButton>
        )}
        {currentStep < stepItems.length - 1 ? (
          <ActionButton icon={<ArrowRight size={14} />} onClick={goNext}>
            Next
          </ActionButton>
        ) : (
          <ActionButton icon={<Check size={14} />} loading={loading} onClick={handleSubmit}>
            Create request
          </ActionButton>
        )}
      </div>
    </Modal>
  );
};
