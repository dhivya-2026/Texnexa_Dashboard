-- =============================================================================
-- TexNexa Seed Data — Configurable 18-Domain Textile Manufacturing Taxonomy
-- Intentionally contains NO fake live factories, NO connected integrations,
-- NO fabricated AI detections, and NO hardcoded credentials.
-- =============================================================================

INSERT INTO public.process_catalog (code, name, stage_group, display_order, description, default_metric_schema)
VALUES
  ('raw_material_fibre', 'Raw Material & Fibre Processing', 'Fibre Preparation', 1, 'Bale opening, blending, grading, and fibre quality intake checks.', '{"primary_unit":"kg","kpis":["bale_consumption_kg","moisture_pct","trash_content_pct"]}'),
  ('blowroom', 'Blowroom', 'Spinning Preparation', 2, 'Opening, cleaning, and mixing of raw cotton or blended fibres.', '{"primary_unit":"kg","kpis":["throughput_kg_hr","cleaning_efficiency_pct","waste_pct"]}'),
  ('carding', 'Carding', 'Spinning Preparation', 3, 'Individualization of fibres into continuous sliver.', '{"primary_unit":"kg","kpis":["sliver_output_kg","neps_count","card_waste_pct"]}'),
  ('drawing', 'Drawing', 'Spinning Preparation', 4, 'Drafting and doubling sliver for uniformity.', '{"primary_unit":"m","kpis":["delivery_speed_m_min","cv_pct","efficiency_pct"]}'),
  ('combing', 'Combing', 'Spinning Preparation', 5, 'Removal of short fibres and residual impurities.', '{"primary_unit":"kg","kpis":["noil_pct","output_kg_hr","stoppage_count"]}'),
  ('roving', 'Roving', 'Spinning Preparation', 6, 'Drafting sliver into roving packages for spinning.', '{"primary_unit":"kg","kpis":["spindle_efficiency_pct","roving_break_rate","output_kg"]}'),
  ('spinning', 'Spinning', 'Yarn Formation', 7, 'Converting roving into yarn (ring, rotor, air-jet).', '{"primary_unit":"kg","kpis":["grams_per_spindle_shift","end_breaks_per_1000_sh","yarn_count_ne"]}'),
  ('winding', 'Winding', 'Yarn Preparation', 8, 'Auto-coning and yarn clearing into knot-free packages.', '{"primary_unit":"kg","kpis":["drum_efficiency_pct","cuts_per_100km","output_kg"]}'),
  ('warping', 'Warping', 'Fabric Preparation', 9, 'Preparing parallel warp yarn beams.', '{"primary_unit":"m","kpis":["warp_breaks_per_million_m","beam_output_m","efficiency_pct"]}'),
  ('sizing', 'Sizing', 'Fabric Preparation', 10, 'Applying protective size film to warp yarns.', '{"primary_unit":"m","kpis":["size_pickup_pct","moisture_pct","output_m"]}'),
  ('weaving', 'Weaving', 'Fabric Formation', 11, 'Interlacing warp and weft yarns on looms.', '{"primary_unit":"m","kpis":["loom_efficiency_pct","picks_per_minute","warp_weft_stops","output_m"]}'),
  ('knitting', 'Knitting', 'Fabric Formation', 12, 'Interlooping yarn into circular or flat knitted fabric.', '{"primary_unit":"kg","kpis":["courses_per_cm","machine_efficiency_pct","output_kg","needle_breaks"]}'),
  ('dyeing', 'Dyeing', 'Wet Processing', 13, 'Batch or continuous colouration with shade & liquor control.', '{"primary_unit":"kg","kpis":["batch_right_first_time_pct","liquor_ratio","cycle_time_min","delta_e_shade"]}'),
  ('processing', 'Processing', 'Wet Processing', 14, 'Scouring, bleaching, mercerizing, and printing.', '{"primary_unit":"m","kpis":["throughput_m_hr","chemical_consumption","rework_pct"]}'),
  ('finishing', 'Finishing', 'Wet Processing', 15, 'Stentering, compacting, calendering, and functional finishes.', '{"primary_unit":"m","kpis":["gsm_variance","shrinkage_pct","width_tolerance_mm"]}'),
  ('garment_manufacturing', 'Garment Manufacturing', 'Apparel', 16, 'Cutting, sewing, line balancing, pressing, and assembly.', '{"primary_unit":"pcs","kpis":["line_efficiency_pct","sam_produced","dhu_pct","wip_pcs"]}'),
  ('fabric_inspection', 'Fabric Inspection', 'Quality', 17, 'Four-point / visual / CV-assisted fabric roll inspection.', '{"primary_unit":"m","kpis":["points_per_100_sq_yd","inspected_meters","verified_defects"]}'),
  ('packaging', 'Packaging', 'Dispatch', 18, 'Grading, folding, tagging, carton packing, and dispatch prep.', '{"primary_unit":"cartons","kpis":["packed_units","dispatch_accuracy_pct","repack_rate_pct"]}')
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  stage_group = EXCLUDED.stage_group,
  display_order = EXCLUDED.display_order,
  description = EXCLUDED.description,
  default_metric_schema = EXCLUDED.default_metric_schema;
