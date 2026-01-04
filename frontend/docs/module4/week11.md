---
sidebar_position: 3
title: Week 11 - Training VLA Models
description: Fine-tune OpenVLA on custom tasks using LoRA and your own demonstration dataset
---

# Week 11: Training VLA Models

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Fine-tune a VLA model on your custom manipulation task. Learn Parameter-Efficient Fine-Tuning (PEFT) with LoRA to adapt large models on consumer GPUs.

</div>

## 🔧 Part 1: Dataset Preparation

### Converting Demonstrations to Training Format

```python
import numpy as np
import torch
from datasets import Dataset
from PIL import Image

def prepare_dataset(demo_files):
    """Convert robot demonstrations to HuggingFace dataset."""

    data = {
        'image': [],
        'instruction': [],
        'action': []
    }

    for demo_file in demo_files:
        with open(demo_file, 'rb') as f:
            demo = pickle.load(f)

        # Extract frames
        for i in range(len(demo['observations']['image'])):
            img = Image.fromarray(demo['observations']['image'][i])
            data['image'].append(img)
            data['instruction'].append(demo['language'])
            data['action'].append(demo['actions'][i])

    return Dataset.from_dict(data)

# Load demonstrations
dataset = prepare_dataset(glob.glob('demos/*.pkl'))
print(f"Dataset size: {len(dataset)}")

# Train/val split
dataset = dataset.train_test_split(test_size=0.1)
```

### Data Augmentation

```python
from torchvision import transforms

augmentation = transforms.Compose([
    transforms.ColorJitter(brightness=0.2, contrast=0.2),
    transforms.RandomRotation(5),
    transforms.RandomResizedCrop(224, scale=(0.9, 1.0))
])

def augment_sample(sample):
    sample['image'] = augmentation(sample['image'])
    return sample

augmented_dataset = dataset.map(augment_sample)
```

## 🚀 Part 2: Fine-tuning with LoRA

### Why LoRA?

**Low-Rank Adaptation (LoRA)** enables fine-tuning billion-parameter models on single GPU:
- Only train &lt;1% of parameters
- RTX 3080 can fine-tune 7B model
- Maintains base model performance

### Training Script

```python
from transformers import TrainingArguments
from peft import LoraConfig, get_peft_model
from openvla import OpenVLA, VLATrainer

# Load base model
model = OpenVLA.from_pretrained(
    "openvla/openvla-7b",
    torch_dtype=torch.bfloat16,
    device_map="auto"
)

# Configure LoRA
lora_config = LoraConfig(
    r=16,                    # Rank
    lora_alpha=32,          # Scaling factor
    target_modules=["q_proj", "v_proj"],  # Which layers to adapt
    lora_dropout=0.05,
    bias="none"
)

# Apply LoRA
model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
# Output: trainable params: 4.2M || all params: 7B || trainable%: 0.06%

# Training arguments
training_args = TrainingArguments(
    output_dir="./openvla-finetuned",
    num_train_epochs=10,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=1e-4,
    lr_scheduler_type="cosine",
    warmup_steps=100,
    logging_steps=10,
    save_steps=500,
    eval_steps=100,
    fp16=True,
    dataloader_num_workers=4,
    remove_unused_columns=False
)

# Trainer
trainer = VLATrainer(
    model=model,
    args=training_args,
    train_dataset=dataset['train'],
    eval_dataset=dataset['test']
)

# Train!
trainer.train()

# Save
model.save_pretrained("./openvla-finetuned-lora")
```

### Monitoring Training

```python
# TensorBoard
from torch.utils.tensorboard import SummaryWriter

writer = SummaryWriter('runs/vla_training')

# Log metrics
writer.add_scalar('Loss/train', loss, epoch)
writer.add_scalar('Accuracy/val', accuracy, epoch)

# View in browser
# tensorboard --logdir=runs
```

## 🧪 Part 3: Evaluation

### Success Rate Metric

```python
def evaluate_model(model, test_env, num_episodes=50):
    """Evaluate VLA model success rate."""

    successes = 0

    for ep in range(num_episodes):
        obs = test_env.reset()
        instruction = test_env.get_instruction()

        done = False
        while not done:
            # VLA inference
            action = model.predict_action(
                image=obs['image'],
                instruction=instruction
            )

            # Execute
            obs, reward, done, info = test_env.step(action)

        if info['success']:
            successes += 1

    success_rate = successes / num_episodes
    print(f"Success rate: {success_rate:.2%}")

    return success_rate
```

## 🎯 Week 11 Capstone

**Objective:** Fine-tune OpenVLA on custom manipulation task.

**Requirements:**
- Collect 50+ demonstrations
- Fine-tune with LoRA
- Achieve >70% success rate
- Compare to pre-trained model

**Deliverable:** Trained model weights + evaluation report

## 📚 Resources

- [LoRA Paper](https://arxiv.org/abs/2106.09685)
- [PEFT Library](https://github.com/huggingface/peft)
- [OpenVLA Training Docs](https://openvla.github.io/training)

## ✅ Week 11 Checklist

- [ ] Prepared training dataset (50+ demos)
- [ ] Implemented data augmentation
- [ ] Fine-tuned model with LoRA
- [ ] Evaluated on test set (>70% success)
- [ ] Compared to baseline

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 10: VLA Basics](./week10.md)
</div>

<div>
**Next**: [Week 12: VLA Deployment →](./week12.md)
</div>

</div>
