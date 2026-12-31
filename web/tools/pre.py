import smp,sys
[getattr(smp,n)() for n in sys.argv[1:]]
