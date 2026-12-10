# Decoder-Only Causal Self-Attention Using GPT-2
# Demonstrate causal self-attention using pretrained GPT-2.
 
 
import torch
from transformers import GPT2Tokenizer, GPT2Model, GPT2Config
 
# Load pretrained GPT-2 tokenizer
tokenizer = GPT2Tokenizer.from_pretrained("gpt2")
 
# Load GPT-2 configuration
config = GPT2Config.from_pretrained("gpt2")
 
# Use eager attention to obtain attention weights
config._attn_implementation = "eager"
 
# Load pretrained GPT-2 model
model = GPT2Model.from_pretrained(
    "gpt2",
    config=config
)
 
# Set evaluation mode
model.eval()
 
# Accept input from the user
text = input("Enter a sentence: ") or "What is artificial intelligence?"
 
# Tokenize input
inputs = tokenizer(text, return_tensors="pt")
 
# Extract tokens and IDs
tokens = tokenizer.convert_ids_to_tokens(inputs["input_ids"][0])
 
print("\nTokens:", tokens)
print("Token IDs:", inputs["input_ids"].tolist())
 
# Perform inference and request attention weights
with torch.no_grad():
    outputs = model(
        **inputs,
        output_attentions=True
    )
 
# Extract attention weights from first Transformer layer
attention_weights = outputs.attentions[0]
 
# Display first attention head
print("\nGPT-2 Causal Attention Weights:")
print(attention_weights[0, 0])
 
# Display attention shape
print("\nAttention Shape:", attention_weights.shape)
 
# Encoder-Decoder Attention Using T5
# Demonstrate encoder self-attention, decoder causal self-attention and cross-attention using pretrained T5.
 
 
import torch
from transformers import T5Tokenizer, T5ForConditionalGeneration, T5Config
 
# Load pretrained T5 tokenizer
tokenizer = T5Tokenizer.from_pretrained("t5-small")
 
# Load T5 configuration
config = T5Config.from_pretrained("t5-small")
 
# Use eager attention to obtain attention weights
config._attn_implementation = "eager"
 
# Load pretrained T5 model
model = T5ForConditionalGeneration.from_pretrained(
    "t5-small",
    config=config
)
 
# Set evaluation mode
model.eval()
 
# Accept input from the user
text = input("Enter a sentence: ") or "What is artificial intelligence?"
 
# Tokenize input
inputs = tokenizer(text, return_tensors="pt")
 
# Create decoder input IDs by shifting the input IDs
decoder_input_ids = model._shift_right(inputs["input_ids"])
 
# Display input tokens and IDs
tokens = tokenizer.convert_ids_to_tokens(inputs["input_ids"][0])
 
print("\nTokens:", tokens)
print("Token IDs:", inputs["input_ids"].tolist())
 
# Perform inference and request attention weights
with torch.no_grad():
    outputs = model(
        input_ids=inputs["input_ids"],
        attention_mask=inputs["attention_mask"],
        decoder_input_ids=decoder_input_ids,
        output_attentions=True,
        return_dict=True
    )
 
# Extract encoder self-attention
encoder_attention = outputs.encoder_attentions[0]
 
# Extract decoder causal self-attention
decoder_attention = outputs.decoder_attentions[0]
 
# Extract decoder cross-attention
# cross attention means the decoder is attending to the encoder's output
cross_attention = outputs.cross_attentions[0]
 
# Display encoder attention
print("\nT5 Encoder Self-Attention:")
print(encoder_attention[0, 0])
 
# Display decoder attention
print("\nT5 Decoder Causal Self-Attention:")
print(decoder_attention[0, 0])
 
# Display cross-attention
print("\nT5 Cross-Attention:")
print(cross_attention[0, 0])
 
# Display attention dimensions
print("\nEncoder Attention Shape:", encoder_attention.shape)
print("Decoder Attention Shape:", decoder_attention.shape)
print("Cross Attention Shape:", cross_attention.shape)
 
 