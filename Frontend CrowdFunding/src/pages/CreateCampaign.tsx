import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText, DollarSign, Calendar, Image,
  Tag, AlertCircle, Send, Upload, X
} from 'lucide-react';
import AnimatedButton from '@/components/AnimatedButton';
import { campaignAPI, uploadAPI } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

const categories = ['medical', 'education', 'business', 'disaster_relief', 'technology', 'community'];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: '',
    category: '',
    endDate: '',
    urgency: 'medium',
    beneficiary: {
      name: '',
    },
    story: {
      problem: '',
      solution: '',
    },
  });
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    else if (formData.title.length < 10) newErrors.title = 'Title must be at least 10 characters';

    if (!formData.description.trim()) newErrors.description = 'Description is required';
    else if (formData.description.length < 50) newErrors.description = 'Description must be at least 50 characters';

    if (!formData.targetAmount || parseFloat(formData.targetAmount) < 1000) {
      newErrors.targetAmount = 'Goal must be at least Rs 1,000';
    }

    if (!formData.category) newErrors.category = 'Please select a category';

    if (!formData.endDate) newErrors.endDate = 'Deadline is required';
    else if (new Date(formData.endDate) <= new Date()) {
      newErrors.endDate = 'Deadline must be in the future';
    }

    if (!formData.beneficiary.name.trim()) newErrors.beneficiaryName = 'Beneficiary name is required';

    if (!formData.story.problem.trim()) newErrors.storyProblem = 'Problem description is required';
    else if (formData.story.problem.length < 10) newErrors.storyProblem = 'Problem must be at least 10 characters';

    if (!formData.story.solution.trim()) newErrors.storySolution = 'Solution description is required';
    else if (formData.story.solution.length < 10) newErrors.storySolution = 'Solution must be at least 10 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 5) {
      toast({ title: 'Maximum 5 images allowed', variant: 'destructive' });
      return;
    }

    setImages(prev => [...prev, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrls(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      // Upload images first
      let imageUrls: string[] = [];
      if (images.length > 0) {
        const uploadRes = await uploadAPI.uploadCampaignImages(images);
        imageUrls = uploadRes.data.urls;
      }

      // Create campaign
      await campaignAPI.create({
        ...formData,
        targetAmount: parseFloat(formData.targetAmount),
        images: imageUrls,
      });

      toast({
        title: 'Campaign Submitted!',
        description: 'Your campaign has been submitted for review.',
      });

      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create campaign',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-10">
            <h1 className="font-display text-4xl font-bold mb-4">Create Your Campaign</h1>
            <p className="text-muted-foreground">
              Fill out the form below to submit your campaign for review.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8 p-4 rounded-lg bg-primary/5 border border-primary/20 flex items-start gap-3"
          >
            <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-primary mb-1">Campaign Approval Process</p>
              <p className="text-muted-foreground">
                After submitting, your campaign will be pending approval.
              </p>
            </div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Title */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4" />Campaign Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Enter a catchy title"
                className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.title ? 'border-destructive' : 'border-border'
                  } focus:border-primary focus:ring-1 focus:ring-primary outline-none`}
              />
              {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
            </div>

            {/* Category & Urgency */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Tag className="h-4 w-4" />Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.category ? 'border-destructive' : 'border-border'
                    } focus:border-primary outline-none capitalize`}
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="capitalize">
                      {cat.replace('_', ' ')}
                    </option>
                  ))}
                </select>
                {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Urgency</label>
                <select
                  value={formData.urgency}
                  onChange={(e) => handleChange('urgency', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-primary outline-none capitalize"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe your campaign in detail"
                rows={6}
                className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.description ? 'border-destructive' : 'border-border'
                  } focus:border-primary outline-none resize-none`}
              />
              <p className="text-xs text-muted-foreground">
                {formData.description.length}/500 characters (minimum 50)
              </p>
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </div>

            {/* Goal & Deadline */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />Funding Goal (PKR)
                </label>
                <input
                  type="number"
                  value={formData.targetAmount}
                  onChange={(e) => handleChange('targetAmount', e.target.value)}
                  placeholder="100000"
                  min="1000"
                  className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.targetAmount ? 'border-destructive' : 'border-border'
                    } focus:border-primary outline-none`}
                />
                {errors.targetAmount && <p className="text-sm text-destructive">{errors.targetAmount}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />Deadline
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleChange('endDate', e.target.value)}
                  min={minDate}
                  className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.endDate ? 'border-destructive' : 'border-border'
                    } focus:border-primary outline-none`}
                />
                {errors.endDate && <p className="text-sm text-destructive">{errors.endDate}</p>}
              </div>
            </div>

            {/* Beneficiary Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Beneficiary Name</label>
              <input
                type="text"
                value={formData.beneficiary.name}
                onChange={(e) => setFormData(prev => ({ ...prev, beneficiary: { ...prev.beneficiary, name: e.target.value } }))}
                placeholder="Who will benefit from this campaign?"
                className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.beneficiaryName ? 'border-destructive' : 'border-border'} focus:border-primary outline-none`}
              />
              {errors.beneficiaryName && <p className="text-sm text-destructive">{errors.beneficiaryName}</p>}
            </div>

            {/* Problem Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Problem / Need</label>
              <textarea
                value={formData.story.problem}
                onChange={(e) => setFormData(prev => ({ ...prev, story: { ...prev.story, problem: e.target.value } }))}
                placeholder="Describe the problem or need this campaign addresses"
                rows={4}
                className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.storyProblem ? 'border-destructive' : 'border-border'} focus:border-primary outline-none resize-none`}
              />
              {errors.storyProblem && <p className="text-sm text-destructive">{errors.storyProblem}</p>}
            </div>

            {/* Solution Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Solution / How Funds Will Help</label>
              <textarea
                value={formData.story.solution}
                onChange={(e) => setFormData(prev => ({ ...prev, story: { ...prev.story, solution: e.target.value } }))}
                placeholder="Explain how the funds will solve the problem"
                rows={4}
                className={`w-full px-4 py-3 rounded-lg bg-secondary border ${errors.storySolution ? 'border-destructive' : 'border-border'} focus:border-primary outline-none resize-none`}
              />
              {errors.storySolution && <p className="text-sm text-destructive">{errors.storySolution}</p>}
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Image className="h-4 w-4" />Campaign Images (Max 5)
              </label>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                  id="image-upload"
                  disabled={images.length >= 5}
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload images ({images.length}/5)
                  </p>
                </label>
              </div>

              {previewUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-4 mt-4">
                  {previewUrls.map((url, i) => (
                    <div key={i} className="relative">
                      <img src={url} alt="" className="w-full h-24 object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 bg-destructive text-white rounded-full p-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="pt-6 border-t border-border">
              <AnimatedButton
                type="submit"
                variant="cta"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
              >
                <Send className="h-5 w-5" />
                Submit Campaign for Review
              </AnimatedButton>
            </div>
          </motion.form>
        </motion.div>
      </div>
    </div>
  );
}
