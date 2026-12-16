DROP POLICY IF EXISTS "Position availability is public" ON public.fund_positions;
DROP POLICY IF EXISTS "Funds are publicly readable" ON public.funds;
REVOKE ALL ON public.fund_positions, public.funds FROM anon;