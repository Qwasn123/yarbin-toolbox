"""QD 二维码设计器 - 激活码生成工具  用法: python generate_keys.py [数量]"""
import hashlib, random, string, sys
SALT = "qd_2024_pro"

def gen():
    b = lambda: ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
    return f"QD-{b()}-{b()}-{b()}"

def h(code): return hashlib.sha256((code+SALT).encode()).hexdigest()

def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    print(f"🔑 生成 {n} 个激活码...\n" + "="*60)
    cs, hs = [], []
    for i in range(n):
        c = gen(); hh = h(c); cs.append(c); hs.append(hh)
        print(f"  {i+1:2d}. {c}  →  {hh[:32]}...")
    print("="*60 + f"\n📋 激活码:\n" + "\n".join(f"   {c}" for c in cs))
    print(f"\n📝 哈希数组:\nconst ACTIVATION_HASHES = [")
    for hh in hs: print(f"    '{hh}',")
    print("  ];")

if __name__ == "__main__": main()
